import { filePathSchema } from "dalbo-facts";
import { VersionControlFailedError } from "dalbo-version-control";
import { gitWorkingFolder, runnerOver } from "dalbo-version-control-git";
import { describe, expect, it } from "vitest";

/** git where it can't be started at all. */

const HERE = filePathSchema.parse("/gone");
const cause = Object.assign(new Error("spawn git ENOENT"), { code: "ENOENT" });
const notThere = gitWorkingFolder(runnerOver(() => Promise.reject(cause)));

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
      await expect(failed).rejects.toBeInstanceOf(VersionControlFailedError);
      await expect(failed).rejects.toMatchObject({
        message: `git ${words} couldn't be started in /gone: spawn git ENOENT`,
        cause,
      });
    },
  );
});
