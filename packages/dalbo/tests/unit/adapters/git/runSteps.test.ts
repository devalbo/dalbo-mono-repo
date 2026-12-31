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
import { path } from "#tests/helpers/fakeContext.ts";
import { out, scripted } from "#tests/helpers/git/scriptedGit.ts";

/** What the steps' runner says where there's little to say it with (slice-044). */

const AT = path("/w/dalbo-044");
const FROM = commitSchema.parse("a".repeat(40));
const ASKED = {
  slice: sliceIdSchema.parse("slice-044"),
  branch: branchNameSchema.parse("slice-044-start"),
  onto: FROM,
  plan: {
    path: planPathSchema.parse("docs/dalbo/plans/slice-044-start.md"),
    blob: blobSchema.parse("b".repeat(40)),
  },
  made: false,
  into: null,
};

/** A start whose steps are run by a program that ends 3 and says nothing. */
const startedWith = (planText: Parameters<typeof runSteps>[0]["planText"]) => {
  const doSteps = runSteps({
    run: () => Promise.resolve(out("", 3, "")),
    writeText: () => Promise.resolve(),
    planText,
    already: planText === null ? [] : ["write-plan"],
    from: FROM,
    began: () => () => {
      // Nothing's kept here: what came of each step is told by what's given back.
    },
  });
  return scripted({}, (_style, words) => words).branches.startSlice(AT, ASKED, doSteps);
};

describe("a start's steps, run", () => {
  it("stop at a plan with no text to write", async () => {
    // Arrange, Act
    const done = await startedWith(null);

    // Assert
    expect(done).toStrictEqual({
      is: "stopped",
      at: "write-plan",
      said: "no text for docs/dalbo/plans/slice-044-start.md",
    });
  });

  it("say how a program ended that said nothing", async () => {
    // Arrange, Act
    const done = await startedWith(fileTextSchema.parse("# slice-044"));

    // Assert
    expect(done).toStrictEqual({ is: "stopped", at: "branch", said: "git ended 3" });
  });
});
