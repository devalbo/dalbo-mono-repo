import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { path } from "#tests/helpers/fakeContext.ts";
import { scripted } from "#tests/helpers/git/scriptedGit.ts";

/** What `Code` in git, by hand, gives the maintainer to start a slice. */

const HERE = path("/r");
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const PLAN_BLOB = blobSchema.parse("3".repeat(40));
const SLICE = branchNameSchema.parse("slice-003-some-short-name");

describe("Code in git: starting a slice, by hand", () => {
  it("prints the maintainer's three commands to make the branch, the plan written already", async () => {
    // Arrange
    const { branches, printed, seen } = scripted({}, (_style, words) => words);

    // Act
    const done = await branches.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: { path: planPathSchema.parse("docs/dalbo/plans/it's a plan.md"), blob: PLAN_BLOB },
      made: false,
      into: null,
    });

    // Assert
    expect(done).toStrictEqual({ is: "printed" });
    expect(printed).toStrictEqual([
      [
        "For the maintainer, git (from Code's by-hand implementer):",
        `  git switch -c ${SLICE} ${HEAD}`,
        String.raw`  git add 'docs/dalbo/plans/it'\''s a plan.md'`,
        "  git commit -m 'plan: approved'",
      ].join("\n"),
    ]);
    expect(seen).toStrictEqual([]);
  });
});

describe("Code in git: how the commands to start a slice are shown", () => {
  it("styles the commands as commands, and not the line that introduces them", async () => {
    // Arrange
    const { branches, printed } = scripted({}, (style, words) =>
      shownWords(`<${style}>${words}</${style}>`),
    );

    // Act
    await branches.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: { path: planPathSchema.parse("docs/dalbo/plans/p.md"), blob: PLAN_BLOB },
      made: false,
      into: null,
    });

    // Assert
    expect(printed[0]?.split("\n")).toStrictEqual([
      "For the maintainer, git (from Code's by-hand implementer):",
      `<command>  git switch -c ${SLICE} ${HEAD}</command>`,
      "<command>  git add docs/dalbo/plans/p.md</command>",
      "<command>  git commit -m 'plan: approved'</command>",
    ]);
  });
});

describe("Code in git: a purpose subslice's start, with no plan (slice-003a2a, Design 6)", () => {
  it("prints the command for its branch alone, with no commit", async () => {
    // Arrange
    const { branches, printed } = scripted({}, (_style, words) => words);

    // Act
    await branches.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003.verification"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: null,
      made: false,
      into: null,
    });

    // Assert
    expect(printed).toStrictEqual([
      [
        "For the maintainer, git (from Code's by-hand implementer):",
        `  git switch -c ${SLICE} ${HEAD}`,
      ].join("\n"),
    ]);
  });
});

describe("Code in git: a slice's branch made already (cl-rp1's finding 2 on slice-002a)", () => {
  it("switches to a branch there already, rather than make it again (cl-rp1's finding 2)", async () => {
    // Arrange
    const { branches, printed } = scripted({}, (_style, words) => words);

    // Act
    await branches.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: { path: planPathSchema.parse("docs/dalbo/plans/p.md"), blob: PLAN_BLOB },
      made: true,
      into: null,
    });

    // Assert
    expect(printed[0]?.split("\n")[1]).toBe(`  git switch ${SLICE}`);
  });
});
