import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  filePathSchema,
  planPathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { shownWords } from "dalbo-brands";
import { type SliceStartAsked, stepProgramSchema, stepWordSchema } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import { stepsFor } from "#src/branches/stepsFor.ts";

/** A start's steps in git's words (slice-044, Design 2), as they're both printed and run. */

const AT = filePathSchema.parse("/w/dalbo");
const ONTO = "a".repeat(40);
const BLOB = "b".repeat(40);
const PLAN = "docs/dalbo/plans/slice-044-start.md";
const ASKED: SliceStartAsked = {
  slice: sliceIdSchema.parse("slice-044"),
  branch: branchNameSchema.parse("slice-044-start"),
  onto: commitSchema.parse(ONTO),
  plan: { path: planPathSchema.parse(PLAN), blob: blobSchema.parse(BLOB) },
  made: false,
  into: null,
};
const git = { does: "run", at: AT, program: "git", given: {} };
const branch = { ...git, kind: "branch", words: ["switch", "-c", "slice-044-start", ONTO] };

describe("a start's steps", () => {
  it("write the plan, make the branch, add the plan and commit it, each where it was asked", () => {
    // Act
    const steps = stepsFor(AT, ASKED);

    // Assert
    expect(steps).toStrictEqual([
      { does: "write", kind: "write-plan", at: AT, path: PLAN, blob: BLOB },
      branch,
      { ...git, kind: "add-plan", words: ["add", PLAN] },
      { ...git, kind: "commit-plan", words: ["commit", "-m", "plan: approved"] },
    ]);
  });

  it("are the branch alone, with no plan", () => {
    // Act
    const steps = stepsFor(AT, { ...ASKED, plan: null });

    // Assert
    expect(steps).toStrictEqual([branch]);
  });

  it("switch to a branch that's there already, rather than make it again", () => {
    // Act
    const steps = stepsFor(AT, { ...ASKED, plan: null, made: true });

    // Assert
    expect(steps).toStrictEqual([{ ...branch, words: ["switch", "slice-044-start"] }]);
  });
});

describe("a start's steps in a folder of its own", () => {
  const folder = filePathSchema.parse("/w/dalbo-044");
  const mark = shownWords("slice-044: being started");
  const lock = ["worktree", "add", "--lock", "--reason", mark, "--detach", folder, ONTO];
  const makes = { ...git, kind: "folder", words: lock };
  const unmarks = { ...git, kind: "unmark-folder", words: ["worktree", "unlock", folder] };
  const install = {
    program: stepProgramSchema.parse("pnpm"),
    words: [stepWordSchema.parse("install")],
    given: {},
  };

  it("make it with its mark first, and take the mark off last", () => {
    // Arrange
    const into = { folder, mark, install: null };

    // Act
    const steps = stepsFor(AT, { ...ASKED, plan: null, into });

    // Assert
    expect(steps).toStrictEqual([makes, { ...branch, at: folder }, unmarks]);
  });

  it("install in it once it's made, where the workspace has an install", () => {
    // Arrange
    const into = { folder, mark, install };

    // Act
    const steps = stepsFor(AT, { ...ASKED, plan: null, into });

    // Assert
    expect(steps[1]).toStrictEqual({ does: "run", kind: "install", at: folder, ...install });
  });
});
