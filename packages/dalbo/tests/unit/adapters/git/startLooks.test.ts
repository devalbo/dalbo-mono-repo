import { describe, expect, it } from "vitest";
import { startLooks } from "#src/adapters/git/startLooks.ts";
import { branchNameSchema } from "dalbo-facts";
import { IN_REPO } from "#tests/helpers/sliceCommands.ts";
import { out } from "#tests/helpers/git/scriptedGit.ts";

/** What `slice start --in` asks git first (slice-044, Design 6), where git answers with neither of its two ends. */

const [MAIN, BRANCH] = [branchNameSchema.parse("main"), branchNameSchema.parse("slice-001-x")];

/** The looks, over a git that ends every run with `code`. */
const looksEnding = (code: 1 | 128) => {
  const ended = out("", code, "fatal: not a git repository");
  return startLooks({
    run: () => Promise.resolve({ args: [], result: ended }),
    git: () => Promise.reject(new Error("only the branch is asked for")),
  });
};

describe("whether a start's branch is there", () => {
  it("is no, where git says so", async () => {
    // Arrange
    const looks = looksEnding(1);

    // Act
    const has = await looks.branchHas(IN_REPO, BRANCH, MAIN);

    // Assert
    expect(has).toEqual({ is: "not-there" });
  });

  it("is a throw, in git's words, where git failed: never taken for no", async () => {
    // Arrange
    const looks = looksEnding(128);

    // Act
    const asked = looks.branchHas(IN_REPO, BRANCH, MAIN);

    // Assert
    await expect(asked).rejects.toThrow("not a git repository");
  });
});
