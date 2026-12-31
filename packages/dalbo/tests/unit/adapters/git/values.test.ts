import { inspect } from "node:util";
import { branchNameSchema, commitSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import { answers, failsBy } from "dalbo-version-control/shared-test";
import { describe, expect, it } from "vitest";
import { valueOf } from "#src/adapters/git/values.ts";
import { gitAsked } from "#src/adapters/git/git.ts";

/** What dalbo's commands are given of version control: the answer alone, or the one throw, as it has always been printed (slice-057o). */

const CWD = filePathSchema.parse("/repo");
const COMMIT = commitSchema.parse("a".repeat(40));

describe("a question of version control's, for dalbo's commands", () => {
  it("gives its answer alone, none too", async () => {
    // Act
    const given = await Promise.all([valueOf(answers("main")), valueOf(answers(null))]);

    // Assert
    expect(given).toStrictEqual(["main", null]);
  });

  it("ends the command where it failed, in the system's words, under the name it's printed with", async () => {
    // Act
    const error = await valueOf(failsBy("git log failed (exit 128): it broke")).catch(inspect);

    // Assert
    expect(error).toMatch(/^VersionControlFailedError: git log failed \(exit 128\): it broke\n/u);
  });

  it("ends it where the commit isn't here, naming it", async () => {
    // Act
    const error = await valueOf(Promise.resolve({ is: "commit-unknown", commit: COMMIT })).catch(
      inspect,
    );

    // Assert
    expect(error).toMatch(new RegExp(`^CommitUnknownError: no commit ${COMMIT} here\n`, "u"));
  });

  it("ends it whichever is asked, where git can't be started", async () => {
    // Arrange
    const { workingFolder, history, depths, startLooks, checkpoints, merges } = gitAsked({
      run: () => Promise.reject(new Error("spawn git ENOENT")),
    });

    // Act
    const asked = await Promise.allSettled([
      workingFolder.at(CWD),
      history.whichRepo(CWD),
      depths.hashOf(CWD, fileTextSchema.parse("a")),
      startLooks.worktrees(CWD),
      checkpoints.state(CWD),
      merges.headOf(CWD, branchNameSchema.parse("main")),
    ]);

    // Assert
    expect(asked.filter(({ status }) => status !== "rejected")).toStrictEqual([]);
  });
});
