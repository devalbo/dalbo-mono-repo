import { describe, expect, it, vi } from "vitest";
import { crashed, crashing, drained } from "#src/adapters/timings/processEnds.ts";

/** What's told as this process ends with a command not done: the innermost alone (slice-033d, Design 3). */

const toldBy = () => vi.fn<() => void>();
const crashedBy = () => vi.fn<Parameters<typeof crashed>[0]>(() => Promise.resolve());

/** What this process calls as Node has nothing left to wait for, ours alone. */
const drainsNow = (): void => {
  const ours = process.listeners("beforeExit").filter(({ name }) => name === "draining");
  expect(ours).toHaveLength(1);
  for (const told of ours) told(0);
};

describe("a process with nothing left to wait for (slice-033d)", () => {
  it("tells the innermost command, once", () => {
    // Arrange
    const [outer, inner] = [toldBy(), toldBy()];
    drained(outer);
    drained(inner);

    // Act
    drainsNow();
    drainsNow();

    // Assert
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it("tells none that has ended, and the one round it instead", () => {
    // Arrange
    const [outer, inner] = [toldBy(), toldBy()];
    drained(outer);
    const ended = drained(inner);
    ended();

    // Act
    drainsNow();

    // Assert
    expect(outer).toHaveBeenCalledTimes(1);
    expect(inner).not.toHaveBeenCalled();
  });
});

describe("something thrown outside any call (slice-033d)", () => {
  it("is told to the innermost command that hasn't ended, and to none where all have", async () => {
    // Arrange
    const [outer, inner] = [crashedBy(), crashedBy()];
    const error = new Error("thrown");
    const outerEnds = crashed(outer);
    const innerEnds = crashed(inner);

    // Act
    await crashing(error);
    innerEnds();
    await crashing(error);
    outerEnds();
    await crashing(error);

    // Assert
    expect(inner.mock.calls).toStrictEqual([[error]]);
    expect(outer.mock.calls).toStrictEqual([[error]]);
  });
});
