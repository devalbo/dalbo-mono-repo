import { filePathSchema } from "dalbo-facts";
import { gitWorkingFolder, runnerOver } from "dalbo-version-control-git";
import { describe, expect, it } from "vitest";
import { failureOf } from "dalbo-version-control/shared-test";

/** git where it can't be started at all. */

const HERE = filePathSchema.parse("/gone");
const notThere = gitWorkingFolder(runnerOver(() => Promise.reject(new Error("spawn git ENOENT"))));

describe("git that can't be started", () => {
  it.each([
    ["top", () => notThere.top(HERE), "rev-parse --show-toplevel"],
    ["at", () => notThere.at(HERE), "rev-parse HEAD"],
  ])(
    "is version control's own failure, with what was asked and where: %s",
    async (_name, asked, words) => {
      // Act
      const failed = asked();

      // Assert
      await expect(failureOf(failed)).resolves.toBe(
        `git ${words} couldn't be started in /gone: spawn git ENOENT`,
      );
    },
  );
});
