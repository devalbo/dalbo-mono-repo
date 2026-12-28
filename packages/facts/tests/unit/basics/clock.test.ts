import { describe, expect, it, vi } from "vitest";
import { realClock } from "../../../src/basics/clock.ts";
import { pidSchema } from "../../../src/basics/processes.ts";

/** The clock dalbo runs by (slice-031b): what browsers have too. A wait's length isn't held here, only its order. */

describe("the real clock", () => {
  it("never goes back, and its sleep ends no sooner than it's asked to", async () => {
    // Arrange
    const from = realClock.now();

    // Act
    await realClock.sleep(5);

    // Assert
    // A timer may be up to a millisecond early by this clock, both being rounded.
    expect(realClock.now() - from).toBeGreaterThanOrEqual(4);
  });

  it("runs what's asked for later, once", async () => {
    // Arrange
    const ran = vi.fn<() => void>();

    // Act
    await new Promise<void>((resolve) => {
      realClock.later(() => {
        ran();
        resolve();
      }, 1);
    });
    await realClock.sleep(5);

    // Assert
    expect(ran).toHaveBeenCalledTimes(1);
  });

  it("never runs what's cancelled before its time", async () => {
    // Arrange
    const ran = vi.fn<() => void>();
    const cancel = realClock.later(ran, 5);

    // Act
    cancel();
    await realClock.sleep(15);

    // Assert
    expect(ran).not.toHaveBeenCalled();
  });
});

describe("a process's id", () => {
  it("is a whole number, 1 or more", () => {
    // Act, Assert
    expect([1, 0, -1, 1.5].map((pid) => pidSchema.safeParse(pid).success)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});
