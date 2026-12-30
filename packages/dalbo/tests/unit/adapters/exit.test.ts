import { exitCodeSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { exitOf } from "#src/adapters/node/exit.ts";

/** A run's exit, a crash's too (slice-033, Design 6; case 13). */

const ran = async (run: Parameters<typeof exitOf>[0]) => {
  const printError = vi.fn<Parameters<typeof exitOf>[1]>();
  const code = await exitOf(run, printError);
  return { code, said: printError.mock.calls.flat().join("") };
};

describe("a run's exit", () => {
  it("is its own, nothing printed, when it ends", async () => {
    // Act, Assert
    await expect(ran(() => Promise.resolve(exitCodeSchema.parse(1)))).resolves.toStrictEqual({
      code: 1,
      said: "",
    });
  });

  it("is 2, never 1, when it throws, the error printed whole: its stack, and its cause", async () => {
    // Arrange
    const cause = new Error("the disk is gone");

    // Act
    const { code, said } = await ran(() => Promise.reject(new Error("broke", { cause })));

    // Assert
    expect(code).toBe(2);
    expect(said).toMatch(/^Error: broke\n {4}at [\s\S]*the disk is gone/u);
  });
});
