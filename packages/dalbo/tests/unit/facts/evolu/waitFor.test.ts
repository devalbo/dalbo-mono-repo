import { describe, expect, it, vi } from "vitest";
import {
  evoluWhy,
  RelaySlow,
  settlesBatch,
  type Watched,
  waitFor,
} from "../../../../src/facts/evolu/waitFor.ts";
import { steppedClock } from "../../../helpers/locks/memoryLock.ts";
import { joined, wsAt } from "../../../helpers/parts.ts";

/** A watched number the test changes. */
const watched = (start: number) => {
  const listeners = new Set<() => void>();
  const value = { now: start };
  const store: Watched<number> = {
    get: () => value.now,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
  const set = (next: number) => {
    value.now = next;
    for (const listener of listeners) {
      listener();
    }
  };
  return { store, set, listeners };
};

describe("waitFor", () => {
  it("resolves at once when the value is already done, and stops listening", async () => {
    const { store, listeners } = watched(1);
    expect(await waitFor(store, (n) => n === 1, { waitMs: 10_000, clock: steppedClock() })).toBe(
      "done",
    );
    expect(listeners.size).toBe(0);
  });

  it("resolves when a change makes it done, not before", async () => {
    const { store, set } = watched(0);
    const done = vi.fn<() => void>();
    const waiting = waitFor(store, (n) => n === 2, { waitMs: 10_000, clock: steppedClock() }).then(
      (how) => {
        done();
        return how;
      },
    );
    set(1);
    await Promise.resolve();
    expect(done).not.toHaveBeenCalled();
    set(2);
    expect(await waiting).toBe("done");
    expect(done).toHaveBeenCalled();
  });

  it("gives up after the wait, saying it timed out (slice-022a, A17)", async () => {
    const { store, listeners } = watched(0);
    const clock = steppedClock();
    const waiting = waitFor(store, () => false, { waitMs: 5, clock });
    await clock.sleep(4);
    expect(listeners.size).toBe(1);
    await clock.sleep(1);
    expect(listeners.size).toBe(0);
    expect(await waiting).toBe("timed out");
  });
});

describe("a relay silent past the wait (slice-022a, A17)", () => {
  it("names the relay and the wait", () => {
    const slow = new RelaySlow(wsAt("localhost:4398/"), 5000);
    expect([slow.message, slow.relay, slow.waitMs]).toEqual([
      joined("the relay at w", "s://localhost:4398/ didn't answer within 5000 ms"),
      wsAt("localhost:4398/"),
      5000,
    ]);
  });
});

describe("settlesBatch", () => {
  it("leaves every mutation but the last alone", () => {
    expect(settlesBatch(0, 2, vi.fn<() => void>(), vi.fn<(error: Error) => void>())).toEqual({});
  });

  it("has the last resolve the batch, or reject it with Evolu's error", () => {
    const resolve = vi.fn<() => void>();
    const reject = vi.fn<(error: Error) => void>();
    const last = settlesBatch(1, 2, resolve, reject);
    last.onSuccess?.();
    expect(resolve).toHaveBeenCalled();
    last.onError?.({ type: "SqliteError" });
    expect(reject).toHaveBeenCalledWith(new Error("Evolu didn't store the facts: SqliteError"));
  });

  it("says Evolu's error by its type and its cause's message, or as it is when it's neither", () => {
    expect(
      evoluWhy({
        type: "UnknownError",
        error: { message: "attempt to write a readonly database", stack: "Error: …" },
      }),
    ).toBe("UnknownError: attempt to write a readonly database");
    expect(evoluWhy("odd")).toBe('"odd"');
  });
});
