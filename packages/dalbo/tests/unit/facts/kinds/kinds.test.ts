import { describe, expect, it } from "vitest";
import { KINDS, type Kinds } from "../../../../src/facts/kinds/all.ts";
import { ROW_KINDS } from "../../../../src/facts/kinds/lists.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";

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

/** Why `kind`'s row with `fields` over it is refused, or null when it's taken. */
const refusalOf = (kind: keyof Kinds, fields: Record<string, unknown>): string | null => {
  const parsed = KINDS[kind].safeParse(rawRowOf(kind, fields));
  return parsed.success ? null : parsed.error.issues.map((issue) => issue.message).join("; ");
};

describe("the 36 kinds of row (slice-003a2a, Design 1)", () => {
  it("are RowKind's, in its order, and each takes a row of its own", () => {
    expect(KIND_NAMES).toEqual([...ROW_KINDS]);
    for (const kind of KIND_NAMES) {
      expect(refusalOf(kind, {}), kind).toBeNull();
    }
  });

  it("each refuses a field it hasn't got", () => {
    for (const kind of KIND_NAMES) {
      expect(refusalOf(kind, { stray: "x" }), kind).not.toBeNull();
    }
  });

  it("each has atTime, and repoId where no id in it says which repo", () => {
    for (const kind of KIND_NAMES) {
      const fields = Object.keys(KINDS[kind].shape);
      expect(fields, kind).toContain("atTime");
      expect(fields.includes("repoId"), kind).toBe(IN_A_REPO.includes(kind));
    }
    expect(IN_A_REPO.length).toBe(19);
  });
});

describe("the rules across a row's fields (slice-003a2a, Design 4)", () => {
  it.each([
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
  ] as const)("%s with %o is refused: %s", (kind, fields, words) => {
    expect(refusalOf(kind, fields)).toContain(words);
  });

  it.each([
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
  ] as const)("%s with %o is taken", (kind, fields) => {
    expect(refusalOf(kind, fields)).toBeNull();
  });
});
