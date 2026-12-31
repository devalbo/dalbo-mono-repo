import { describe, expect, it, vi } from "vitest";
import { durationMsSchema } from "dalbo-facts";
import { type Watched, waitFor } from "#src/syncing/waitFor.ts";
import { steppedClock } from "dalbo-facts/shared-test";

const LONG = durationMsSchema.parse(10_000);
const SHORT = durationMsSchema.parse(5);

/** How far along it is. */
type Step = 0 | 1 | 2;

/** Done at `step`, whether it comes to it or is there already. */
const doneAt = (step: Step) => {
  const isDone = (now: Step) => now === step;
  return { isDone, isDoneNow: isDone };
};

/** Never done. */
const NEVER = { isDone: () => false, isDoneNow: () => false };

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
    await expect(waitFor(store, doneAt(1), { waitMs: LONG, clock: steppedClock(0) })).resolves.toBe(
      "done",
    );
    expect(listeners.size).toBe(0);
  });

  it("resolves when a change makes it done, not before", async () => {
    // Arrange
    const { store, set } = watched(0);
    const done = vi.fn<() => void>();

    // Act
    const waiting = waitFor(store, doneAt(2), { waitMs: LONG, clock: steppedClock(0) }).then(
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
    await expect(waiting).resolves.toBe("done");
    expect(done).toHaveBeenCalledWith();
  });
});

describe("waitFor, never done", () => {
  it("gives up after the wait, saying it timed out (slice-022a, A17)", async () => {
    // Arrange
    const { store, listeners } = watched(0);
    const clock = steppedClock(0);

    // Act
    const waiting = waitFor(store, NEVER, { waitMs: SHORT, clock });
    await clock.sleep(4);

    // Assert
    expect(listeners.size).toBe(1);

    // Act
    await clock.sleep(1);

    // Assert
    expect(listeners.size).toBe(0);
    await expect(waiting).resolves.toBe("timed out");
  });
});
