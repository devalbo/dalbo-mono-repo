import { describe, expect, it, vi } from "vitest";
import { evoluWhy, settlesBatch, type Watched, waitFor } from "../../../src/facts/waitFor.ts";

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
    await waitFor(store, (n) => n === 1, 10_000);
    expect(listeners.size).toBe(0);
  });

  it("resolves when a change makes it done, not before", async () => {
    const { store, set } = watched(0);
    const done = vi.fn<() => void>();
    const waiting = waitFor(store, (n) => n === 2, 10_000).then(() => {
      done();
    });
    set(1);
    await Promise.resolve();
    expect(done).not.toHaveBeenCalled();
    set(2);
    await waiting;
    expect(done).toHaveBeenCalled();
  });

  it("gives up after the wait", async () => {
    const { store, listeners } = watched(0);
    await waitFor(store, () => false, 5);
    expect(listeners.size).toBe(0);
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
