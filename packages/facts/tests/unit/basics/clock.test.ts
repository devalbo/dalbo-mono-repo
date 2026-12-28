import { describe, expect, it, vi } from "vitest";
import { realClock } from "../../../src/basics/clock.ts";
import { pidSchema } from "../../../src/basics/processes.ts";

/** The clock dalbo runs by (slice-031b): what browsers have too. A wait's length isn't held here, only its order. */

describe("the real clock", () => {
  it("never goes back, and its sleep ends no sooner than it's asked to", async () => {
    const from = realClock.now();
    await realClock.sleep(5);
    // A timer may be up to a millisecond early by this clock, both being rounded.
    expect(realClock.now() - from).toBeGreaterThanOrEqual(4);
  });

  it("runs what's asked for later, once", async () => {
    const ran = vi.fn<() => void>();
    await new Promise<void>((resolve) => {
      realClock.later(() => {
        ran();
        resolve();
      }, 1);
    });
    await realClock.sleep(5);
    expect(ran).toHaveBeenCalledTimes(1);
  });

  it("never runs what's cancelled before its time", async () => {
    const ran = vi.fn<() => void>();
    const cancel = realClock.later(ran, 5);
    cancel();
    await realClock.sleep(15);
    expect(ran).not.toHaveBeenCalled();
  });
});

describe("a process's id", () => {
  it("is a whole number, 1 or more", () => {
    expect([1, 0, -1, 1.5].map((pid) => pidSchema.safeParse(pid).success)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});
