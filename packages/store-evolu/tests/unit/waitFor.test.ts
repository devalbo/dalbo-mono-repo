import { describe, expect, it, vi } from "vitest";
import { evoluWhy, RelaySlow, settlesBatch, type Watched, waitFor } from "../../src/waitFor.ts";
import { steppedClock, joined, wsAt } from "dalbo-facts/shared-test";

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
    expect(await waitFor(store, (n) => n === 1, { waitMs: 10_000, clock: steppedClock() })).toBe(
      "done",
    );
    expect(listeners.size).toBe(0);
  });

  it("resolves when a change makes it done, not before", async () => {
    // Arrange
    const { store, set } = watched(0);
    const done = vi.fn<() => void>();

    // Act
    const waiting = waitFor(store, (n) => n === 2, { waitMs: 10_000, clock: steppedClock() }).then(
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
    const waiting = waitFor(store, () => false, { waitMs: 5, clock });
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
    const slow = new RelaySlow(wsAt("localhost:4398/"), 5000);

    // Assert
    expect([slow.message, slow.relay, slow.waitMs]).toEqual([
      joined("the relay at w", "s://localhost:4398/ didn't answer within 5000 ms"),
      wsAt("localhost:4398/"),
      5000,
    ]);
  });
});

describe("settlesBatch", () => {
  it("leaves every mutation but the last alone", () => {
    // Act, Assert
    expect(settlesBatch(0, 2, vi.fn<() => void>(), vi.fn<(error: Error) => void>())).toEqual({});
  });

  it("has the last resolve the batch, or reject it with Evolu's error", () => {
    // Arrange
    const resolve = vi.fn<() => void>();
    const reject = vi.fn<(error: Error) => void>();
    const last = settlesBatch(1, 2, resolve, reject);

    // Act
    last.onSuccess?.();

    // Assert
    expect(resolve).toHaveBeenCalledWith();

    // Act
    last.onError?.({ type: "SqliteError" });

    // Assert
    expect(reject).toHaveBeenCalledWith(new Error("Evolu didn't store the facts: SqliteError"));
  });

  it("says Evolu's error by its type and its cause's message, or as it is when it's neither", () => {
    // Act, Assert
    expect(
      evoluWhy({
        type: "UnknownError",
        error: { message: "attempt to write a readonly database", stack: "Error: …" },
      }),
    ).toBe("UnknownError: attempt to write a readonly database");
    expect(evoluWhy("odd")).toBe('"odd"');
  });
});
