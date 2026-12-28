import { describe, expect, it, vi } from "vitest";
import { durationMsSchema, relayAddressSchema } from "dalbo-facts";
import { RelaySlow, type Watched, waitFor } from "#src/syncing/waitFor.ts";
import { steppedClock, joined, wsAt } from "dalbo-facts/shared-test";

const LONG = durationMsSchema.parse(10_000);
const SHORT = durationMsSchema.parse(5);
const RELAY = relayAddressSchema.parse(wsAt("localhost:4398/"));

/** How far along it is. */
type Step = 0 | 1 | 2;

/** A watched step the test changes. */
const watched = (start: Step) => {
  const listeners = new Set<() => void>();
  const value = { now: start };
  const store: Watched<Step> = {
    get: () => value.now,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
  const set = (next: Step) => {
    value.now = next;
    for (const listener of listeners) {
      listener();
    }
  };
  return { store, set, listeners };
};

describe("waitFor", () => {
  it("resolves at once when the value is already done, and stops listening", async () => {
    // Arrange
    const { store, listeners } = watched(1);

    // Act, Assert
    expect(await waitFor(store, (n) => n === 1, { waitMs: LONG, clock: steppedClock() })).toBe(
      "done",
    );
    expect(listeners.size).toBe(0);
  });

  it("resolves when a change makes it done, not before", async () => {
    // Arrange
    const { store, set } = watched(0);
    const done = vi.fn<() => void>();

    // Act
    const waiting = waitFor(store, (n) => n === 2, { waitMs: LONG, clock: steppedClock() }).then(
      (how) => {
        done();
        return how;
      },
    );
    set(1);
    await Promise.resolve();

    // Assert
    expect(done).not.toHaveBeenCalled();

    // Act
    set(2);

    // Assert
    expect(await waiting).toBe("done");
    expect(done).toHaveBeenCalledWith();
  });
});

describe("waitFor, never done", () => {
  it("gives up after the wait, saying it timed out (slice-022a, A17)", async () => {
    // Arrange
    const { store, listeners } = watched(0);
    const clock = steppedClock();

    // Act
    const waiting = waitFor(store, () => false, { waitMs: SHORT, clock });
    await clock.sleep(4);

    // Assert
    expect(listeners.size).toBe(1);

    // Act
    await clock.sleep(1);

    // Assert
    expect(listeners.size).toBe(0);
    expect(await waiting).toBe("timed out");
  });
});

describe("a relay silent past the wait (slice-022a, A17)", () => {
  it("names the relay and the wait", () => {
    // Act
    const slow = new RelaySlow(RELAY, durationMsSchema.parse(5000));

    // Assert
    expect([slow.message, slow.relay, slow.waitMs]).toEqual([
      joined("the relay at w", "s://localhost:4398/ didn't answer within 5000 ms"),
      wsAt("localhost:4398/"),
      5000,
    ]);
  });
});
