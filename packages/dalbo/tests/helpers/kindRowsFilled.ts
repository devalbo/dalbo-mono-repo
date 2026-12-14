import { KINDS, type Kinds } from "../../src/facts/kinds/all.ts";
import { fieldKindsOf } from "../../src/facts/fieldKinds.ts";
import { rawRowOf } from "./kindRows.ts";

/**
 * Each kind's row with every field set, and with each it may leave empty empty (slice-003a2a, V1):
 * a field its rules forbid beside the rest left empty in the one, a field they ask for kept in the
 * other.
 */

const COMMIT = "fedcba9876543210fedcba9876543210fedcba98";
const BLOB = "76543210fedcba9876543210fedcba9876543210";
const ID = "Zz9_-aBcDeFgHiJkLmNoPq";

/** A value for each field that may be empty, by its name. */
const FILL: Readonly<Record<string, unknown>> = {
  parentSliceId: "slice-003a2",
  stateReason: "parked",
  atCommit: COMMIT,
  note: 'a note, with a comma, and "quotes"',
  docLocation: "docs/dalbo/plans/slice-003a2a-facts.md",
  docBlob: BLOB,
  planDraftedIn: "plan-draft.md",
  guardsBlob: BLOB,
  changedBecause: "the work changed",
  checkRunId: ID,
  noCheckRunReason: "docs-only",
  stillOpen: "the timings\nand the review",
  saidInSlikId: ID,
  behindBecause: "main moved on",
  askedBecause: "a second look",
  labelledBecause: "it reads so",
  blockedBecause: "waits on its parent",
  fixedInCommit: COMMIT,
  movedToSliceId: "slice-004",
  duplicatesId: ID,
  settledBecause: "settled",
  referenceBlob: BLOB,
  retriesCandidateId: ID,
  recordsCommit: COMMIT,
  errorMessage: "exit 1",
  aboutKind: "sliceAdded",
  aboutId: ID,
  stagesLocation: "stages.json",
  stagesBlob: BLOB,
  targetsTyped: "dalbo:check",
  failedAtStage: "line-2",
  savedByCacheMs: 0,
  reportLocation: "report.json",
  reportBlob: BLOB,
  replacesSlikId: ID,
  highlightedText: "the words",
  commandName: "slice set",
  resolvedToCommand: "pnpm dalbo slice set",
  catalogBlob: BLOB,
  inRunId: ID,
  askedByAgent: "cl-albo1",
  refusalCode: "VALUE_UNKNOWN",
  promptedBySlikId: ID,
  invokedBecause: "asked",
  modelName: "claude-opus-5-5",
  tokensIn: 1,
  tokensCacheWritten: 0,
  tokensCacheRead: 2,
  tokensOut: 3,
  outputLocation: "out.txt",
  outputBlob: BLOB,
  answeringSlikId: ID,
  answeringSlikNamed: "msg 64",
  fromSlikId: ID,
  fromSlikNamed: "msg 64",
};

/** The fields left empty in a full row: its rules take one or the other, not both. */
const NEVER_WITH_THE_REST: Partial<Record<keyof Kinds, readonly string[]>> = {
  workDone: ["checkRunId"],
  workAccepted: ["noCheckRunReason"],
  mergeRequested: ["checkRunId"],
  rowSettled: ["movedToSliceId", "duplicatesId"],
};

/** The fields kept in an empty row: its rules ask for them. */
const ASKED_FOR: Partial<Record<keyof Kinds, readonly string[]>> = {
  workDone: ["noCheckRunReason"],
  workAccepted: ["checkRunId"],
  mergeRequested: ["noCheckRunReason"],
  rowSettled: ["fixedInCommit"],
  runEnded: ["failedAtStage"],
};

/** The fields of `kind` that may be empty. */
export const emptiableOf = (kind: keyof Kinds): readonly string[] =>
  [...fieldKindsOf(KINDS[kind])].filter(([, field]) => field.nullable).map(([name]) => name);

/** `kind`'s row with every field set but those its rules forbid beside the rest. */
export const fullRawOf = (kind: keyof Kinds): Record<string, unknown> => {
  const left = NEVER_WITH_THE_REST[kind] ?? [];
  const filled = emptiableOf(kind)
    .filter((field) => !left.includes(field))
    .map((field): [string, unknown] => [field, FILL[field]]);
  return rawRowOf(kind, {
    ...Object.fromEntries(filled),
    ...Object.fromEntries(left.map((field): [string, null] => [field, null])),
  });
};

/** `kind`'s row with every field that may be empty empty, but those its rules ask for. */
export const emptyRawOf = (kind: keyof Kinds): Record<string, unknown> => {
  const kept = ASKED_FOR[kind] ?? [];
  const full = fullRawOf(kind);
  return {
    ...full,
    ...Object.fromEntries(
      emptiableOf(kind).map((field): [string, unknown] => [
        field,
        kept.includes(field) ? (full[field] ?? FILL[field]) : null,
      ]),
    ),
  };
};
