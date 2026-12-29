import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  fileTextSchema,
  planPathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { runSteps } from "#src/commands/starting/runSteps.ts";
import { stepsFor } from "#src/adapters/git/stepsFor.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { out, scripted } from "#tests/helpers/git/scriptedGit.ts";

/** What the steps' runner says where there's little to say it with, and git's list of folders at its barest (slice-044). */

const AT = path("/w/dalbo-044");
const FROM = commitSchema.parse("a".repeat(40));
const steps = stepsFor(AT, {
  slice: sliceIdSchema.parse("slice-044"),
  branch: branchNameSchema.parse("slice-044-start"),
  onto: FROM,
  plan: {
    path: planPathSchema.parse("docs/dalbo/plans/slice-044-start.md"),
    blob: blobSchema.parse("b".repeat(40)),
  },
  made: false,
  into: null,
});

/** A runner over a program that ends 3 and says nothing. */
const running = (planText: Parameters<typeof runSteps>[0]["planText"]) =>
  runSteps({
    run: () => Promise.resolve(out("", 3)),
    writeText: () => Promise.resolve(),
    planText,
    already: planText === null ? [] : ["write-plan"],
    from: FROM,
    began: () => () => {
      // Nothing's kept here: what came of each step is told by what's given back.
    },
  });

describe("a start's steps, run", () => {
  it("stop at a plan with no text to write", async () => {
    // Arrange, Act
    const done = await running(null)(steps);

    // Assert
    expect(done).toEqual({
      is: "stopped",
      at: "write-plan",
      said: "no text for docs/dalbo/plans/slice-044-start.md",
    });
  });

  it("say how a program ended that said nothing", async () => {
    // Arrange, Act
    const done = await running(fileTextSchema.parse("# slice-044"))(steps);

    // Assert
    expect(done).toEqual({ is: "stopped", at: "branch", said: "git ended 3" });
  });
});

describe("git's folders", () => {
  it("are read where the first is a repo with no checkout", async () => {
    // Arrange
    const bare = "worktree /repo.git\0bare\0\0";
    const { code } = scripted({ "worktree list --porcelain -z": out(bare) });

    // Act
    const trees = await code.startLooks.worktrees(AT);

    // Assert
    expect(trees).toEqual([
      { folder: "/repo.git", head: null, branch: null, mark: null, main: true },
    ]);
  });
});
