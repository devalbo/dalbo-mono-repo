import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { becauseFreeTextSchema } from "#src/kinds/brands.ts";
import { KINDS, type Kinds } from "../../../src/kinds/all.ts";
import { ROW_KINDS } from "../../../src/kinds/lists.ts";
import { rawRowOf } from "../../../shared-test/rows/kindRows.ts";

const KIND_NAMES = Object.keys(KINDS).filter((name): name is keyof Kinds => name in KINDS);

/** The kinds with `repoId` (Design 1): every other names its repo through an id in it. */
const IN_A_REPO = [
  "sliceAdded",
  "sliceStateSet",
  "sliceOwnerSet",
  "sliceStartedOnBranch",
  "sliceWorkflowSet",
  "branchMergedIntoSlice",
  "planPartWritten",
  "planApproved",
  "workDone",
  "workAccepted",
  "mergeRequested",
  "candidateProposed",
  "runStarted",
  "slikWritten",
  "commandRan",
  "workSpent",
  "measured",
  "repoNamed",
  "agentAdded",
];

/** The raw fields put over a kind's row. */
type Over = NonNullable<Parameters<typeof rawRowOf>[1]>;
type Words = z.input<typeof becauseFreeTextSchema>;

/** Each reason `kind`'s row with `fields` over it is refused: none for one that's taken. */
const refusalsOf = (kind: keyof Kinds, fields: Over): readonly Words[] =>
  KINDS[kind].safeParse(rawRowOf(kind, fields)).error?.issues.map((issue) => issue.message) ?? [];

/** A row that breaks one rule across its fields, with what it's refused for. */
const REFUSED: readonly (readonly [keyof Kinds, Over, Words])[] = [
  ["workDone", { checkRunId: "MtHWG-7GbtnFuy2RgEN2Fw" }, "exactly one"],
  ["workAccepted", { checkRunId: null }, "exactly one"],
  ["mergeRequested", { noCheckRunReason: null }, "exactly one"],
  ["sliceStartedOnBranch", { docBlob: null }, "a start's plan"],
  ["mergeReviewed", { docLocation: null }, "a review's document"],
  ["runEnded", { reportLocation: "report.json" }, "a run's report"],
  ["commandRan", { outputLocation: "out.txt" }, "a command's output"],
  ["runStarted", { stagesLocation: "stages.json" }, "a run's stages"],
  ["runStarted", { aboutId: null }, "a run is about a row"],
  ["slikHighlighted", { aboutKind: "sliceAdded" }, "a highlight is about a row"],
  ["measured", { aboutId: "MtHWG-7GbtnFuy2RgEN2Fw" }, "a measure is about a row"],
  ["runEnded", { failedAtStage: null }, "the stage it failed at"],
  ["runEnded", { runOutcome: "every-stage-passed" }, "the stage it failed at"],
  ["rowSettled", { fixedInCommit: null }, "how it was settled"],
  ["rowSettled", { movedToSliceId: "slice-004" }, "how it was settled"],
  ["rowSettled", { settledHow: "duplicate", fixedInCommit: null }, "how it was settled"],
  ["rowSettled", { settledHow: "dropped", fixedInCommit: null }, "says why"],
  ["rowSettled", { settledHow: "accepted", fixedInCommit: null }, "says why"],
  ["commandRan", { tokensIn: 4 }, "four token counts"],
];

/** A row that keeps the rule another way. */
const TAKEN: readonly (readonly [keyof Kinds, Over])[] = [
  ["workDone", { checkRunId: "MtHWG-7GbtnFuy2RgEN2Fw", noCheckRunReason: null }],
  ["runEnded", { runOutcome: "every-stage-passed", failedAtStage: null }],
  ["rowSettled", { settledHow: "dropped", fixedInCommit: null, settledBecause: "not worth it" }],
  [
    "rowSettled",
    { settledHow: "duplicate", fixedInCommit: null, duplicatesId: "MtHWG-7GbtnFuy2RgEN2Fw" },
  ],
  [
    "rowSettled",
    { settledHow: "moved-to-a-slice", fixedInCommit: null, movedToSliceId: "slice-004" },
  ],
  ["rowSettled", { settledHow: "answered", fixedInCommit: null }],
  ["commandRan", { tokensIn: 4, tokensCacheWritten: 0, tokensCacheRead: 10, tokensOut: 2 }],
  ["slikHighlighted", { aboutKind: "sliceAdded", aboutId: "MtHWG-7GbtnFuy2RgEN2Fw" }],
];

describe("the 36 kinds of row (slice-003a2a, Design 1)", () => {
  it("are RowKind's, in its order, and each takes a row of its own", () => {
    // Assert
    expect(KIND_NAMES).toEqual([...ROW_KINDS]);

    // Act, Assert
    for (const kind of KIND_NAMES) {
      expect(refusalsOf(kind, {}), kind).toStrictEqual([]);
    }
  });

  it("each refuses a field it hasn't got", () => {
    // Act, Assert
    for (const kind of KIND_NAMES) {
      expect(refusalsOf(kind, { stray: "x" }), kind).not.toStrictEqual([]);
    }
  });

  it("each has atTime, and repoId where no id in it says which repo", () => {
    // Act, Assert
    for (const kind of KIND_NAMES) {
      const fields = Object.keys(KINDS[kind].shape);
      expect(fields, kind).toContain("atTime");
      expect(fields.includes("repoId"), kind).toBe(IN_A_REPO.includes(kind));
    }
    expect(IN_A_REPO).toHaveLength(19);
  });
});

describe("the rules across a row's fields (slice-003a2a, Design 4)", () => {
  it.each(REFUSED)("%s with %o is refused: %s", (kind, fields, words) => {
    // Act, Assert
    expect(refusalsOf(kind, fields).join("; ")).toContain(words);
  });

  it.each(TAKEN)("%s with %o is taken", (kind, fields) => {
    // Act, Assert
    expect(refusalsOf(kind, fields)).toStrictEqual([]);
  });
});
