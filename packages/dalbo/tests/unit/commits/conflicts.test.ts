import { type BranchName, branchNameSchema, commitSchema, filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { sliceToTrySchema } from "#src/commits/conflicts.contract.ts";
import { conflictsOf } from "#src/commits/conflicts.ts";
import type { ContextMerges } from "#src/commits/conflicts.contract.ts";

type TriedMerges = ContextMerges["merges"];

/** slice-048: each slice tried on `main`, as it was when it was asked. */

const AT = filePathSchema.parse("/repo");
const [MAIN, LATER, FIRST, SECOND] = [
  commitSchema.parse("a".repeat(40)),
  commitSchema.parse("f".repeat(40)),
  commitSchema.parse("b".repeat(40)),
  commitSchema.parse("c".repeat(40)),
];
const HEADS = new Map([
  [branchNameSchema.parse("main"), MAIN],
  [branchNameSchema.parse("slice-001-first"), FIRST],
  [branchNameSchema.parse("slice-002-second"), SECOND],
]);

/** Branches at their commits, `main` moving once it's been read; and the commits that conflict with the first `main`. */
const repo = (heads: typeof HEADS): TriedMerges => {
  const read = new Set<BranchName>();
  return {
    headOf: (_cwd, branch) => {
      const again = read.has(branch);
      read.add(branch);
      return Promise.resolve(again ? LATER : (heads.get(branch) ?? null));
    },
    between: (_cwd, onto, head) =>
      Promise.resolve(onto === MAIN && head === FIRST ? [filePathSchema.parse("a.md")] : []),
  };
};
const slices = z.array(sliceToTrySchema).parse([
  { slice: "slice-002", branch: "slice-002-second" },
  { slice: "slice-001", branch: "slice-001-first" },
  { slice: "slice-003", branch: "slice-003-gone" },
  { slice: "slice-004", branch: null },
]);

describe("which slices conflict with main", () => {
  it("is a row each, in the order given, every one tried on the same main", async () => {
    // Arrange
    const merges = repo(HEADS);

    // Act
    const answer = await conflictsOf(merges, AT, slices);

    // Assert
    expect(answer).toStrictEqual({
      main: MAIN,
      rows: [
        { is: "tried", slice: "slice-002", head: SECOND, conflicts: [] },
        { is: "tried", slice: "slice-001", head: FIRST, conflicts: ["a.md"] },
        { is: "no-branch-here", slice: "slice-003", branch: "slice-003-gone" },
        { is: "no-start-kept", slice: "slice-004" },
      ],
    });
  });

  it("is a throw with no main here", async () => {
    // Arrange
    const merges = repo(new Map());

    // Act
    const asking = conflictsOf(merges, AT, slices);

    // Assert
    await expect(asking).rejects.toThrow("there's no branch main here to try them on");
  });
});
