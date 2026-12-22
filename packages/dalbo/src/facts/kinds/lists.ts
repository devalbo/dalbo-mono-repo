import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type Label,
  labelSchema,
  type MeasureName,
  type SliceState,
  sliceStateSchema,
  type StageName,
} from "./brands.ts";

/**
 * The lists a row's words come from (slice-003a2a; `docs/guide/data/README.md`, The closed lists, on
 * `records`): dalbo's own, each a `z.enum`, so a value not in one doesn't compile and isn't stored;
 * and the defaults dalbo ships for a repo's own (its states, labels, stages and measures), which a
 * repo's file starts from. A repo's list is checked when a row is written, never when it's read.
 */

/** Every kind of row, by name: what `aboutKind` and the like name. */
export const ROW_KINDS = [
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
  "mergeReviewAsked",
  "mergeReviewed",
  "rowLabelled",
  "rowBlocked",
  "rowUnblocked",
  "rowSettled",
  "referenceAttached",
  "candidateProposed",
  "candidateIncluded",
  "candidateReadyToLand",
  "candidateAbandoned",
  "candidateLandingTried",
  "runStarted",
  "runStageReached",
  "runEnded",
  "slikWritten",
  "slikRelatesTo",
  "slikAddressedTo",
  "slikSeen",
  "slikHighlighted",
  "commandRan",
  "workSpent",
  "measured",
  "repoNamed",
  "agentAdded",
] as const;
export const rowKindSchema = z.enum(ROW_KINDS);
export type RowKind = Inferred<typeof rowKindSchema>;

export const agentKindSchema = z.enum(["person", "clanker"]);
export const planPartNameSchema = z.enum([
  "small-slice-plan",
  "design",
  "implementation",
  "verification",
]);
export const stateReasonSchema = z.enum([
  "picked-up",
  "landed",
  "folded-into-another-slice",
  "parked",
  "waiting-on-a-dependency",
]);
export const workPartSchema = z.enum(["build", "checks"]);
export const noCheckRunReasonSchema = z.enum(["docs-only", "runs-not-recorded-yet"]);
export const mergeRiskSchema = z.enum(["low", "medium", "high"]);
export const reviewVerdictSchema = z.enum([
  "approved",
  "approved-with-findings",
  "approved-with-findings-another-look-asked",
  "changes-asked",
]);
export const settledHowSchema = z.enum([
  "fixed",
  "moved-to-a-slice",
  "duplicate",
  "dropped",
  "accepted",
  "answered",
]);
export const landingOutcomeSchema = z.enum([
  "target-fast-forwarded-to-candidate",
  "landing-refused-target-unchanged",
]);
export const runKindSchema = z.enum(["check", "candidate-build", "migration", "command-block"]);
export const stageProgressSchema = z.enum([
  "stage-started",
  "stage-passed",
  "stage-failed",
  "stage-skipped-not-needed",
]);
export const runOutcomeSchema = z.enum([
  "every-stage-passed",
  "failed-at-a-stage",
  "unable-to-run",
  "stopped",
]);
export const handledBySchema = z.enum(["dalbo", "clanker-by-hand"]);
export const commandOutcomeSchema = z.enum(["done", "refused", "failed"]);
export const turnKindSchema = z.enum(["reading", "working", "replying"]);
export const measureUnitSchema = z.enum(["ms", "bytes", "tokens", "count", "percent"]);
export const measureSourceSchema = z.enum(["daily", "hook", "by-hand", "dalbo"]);

/** Who may give a label: anyone, or only an agent the message it's on is to. */
export const labelBySchema = z.enum(["anyone", "addressee"]);
/** A label's because: never taken, taken, or needed. */
export const labelBecauseSchema = z.enum(["none", "optional", "needed"]);
/** Which of a label's rows stand: each; each agent's latest; or each agent's one (R11). */
export const labelStandsSchema = z.enum(["each", "latest-per-agent", "once-per-agent"]);

/**
 * A label's rules, fields of its definition, checked wherever a `rowLabelled` is written
 * (slice-012c, Design 1a; devalbo in `schema-review.md`: "Approve the four fields"): `on`, the kinds
 * of row it may be on, or any; `by`, who may give it; `because`; and `stands`.
 */
export interface LabelRules {
  readonly on: "any" | readonly RowKind[];
  readonly by: z.infer<typeof labelBySchema>;
  readonly because: z.infer<typeof labelBecauseSchema>;
  readonly stands: z.infer<typeof labelStandsSchema>;
}

/** The rules of every label before slice-012c's, and of one a repo defines with none of its own. */
export const ANY_LABEL: LabelRules = {
  on: "any",
  by: "anyone",
  because: "optional",
  stands: "each",
};

/** A label, as dalbo's list defines it: what it means, what a row with it is owed, and its rules. */
export interface LabelDefined extends LabelRules {
  readonly label: Label;
  readonly means: string;
  readonly expectsAnswer: boolean;
  readonly blocksAtEntry: boolean;
}

const label = (
  raw: string,
  means: string,
  expectsAnswer: boolean,
  blocksAtEntry = false,
  rules: Partial<LabelRules> = {},
): LabelDefined => ({
  label: labelSchema.parse(raw),
  means,
  expectsAnswer,
  blocksAtEntry,
  ...ANY_LABEL,
  ...rules,
});

/** A receiver's response to a message it's to: on the message, its own, once (R11). */
const response = (raw: string, means: string, because: LabelRules["because"]): LabelDefined =>
  label(raw, means, false, false, {
    on: ["slikWritten"],
    by: "addressee",
    because,
    stands: "once-per-agent",
  });

const MOVED =
  "why a slice moved, read from words: a migrated note's, as `StateReason` says for rows written new";
const RISK = "how risky a merge, or any work, reads to this reader; anybody's, each signed";
const SMELL = "a source of friction to come";

/**
 * The labels dalbo ships (`docs/guide/data/said-about-rows.md`, The labels): one table, from which
 * the enum and `defaults/labels.json` both come, the file by `schemas:generate`.
 */
export const DEFAULT_LABELS: readonly LabelDefined[] = [
  label("observation", "something noticed", false),
  label("comment", "words on another row", false),
  label("decision", "an answer that settles something", false),
  label(
    "status",
    "what an agent is doing or waiting on, in its own words; the latest of each agent stands",
    false,
    false,
    { stands: "latest-per-agent" },
  ),
  label("belief", "what an agent takes to be true, for others to see", false),
  label("low-risk", RISK, false),
  label("medium-risk", RISK, false),
  label("high-risk", RISK, false),
  label("picked-up", MOVED, false),
  label("landed", MOVED, false),
  label("folded-into-another-slice", MOVED, false),
  label("parked", MOVED, false),
  label("waiting-on-a-dependency", MOVED, false),
  label(
    "request",
    "a message that asks something of whoever it's to; put on as it's written, so one without it is owed no answer",
    true,
  ),
  label("finding", "something noticed that its slice has to answer, of no kind below", true),
  label("nit", "small, about something there already", true),
  label("smell", SMELL, true),
  label("process-smell", SMELL, true),
  label("code-smell", SMELL, true),
  label("brittleness-smell", SMELL, true),
  label("hole", "something the code does that no test holds", true),
  label("gap", "one plan has what the other lacks", true, true),
  label("mismatch", "two plans read one line differently", true, true),
  label("wish", "a feature asked for, or a fix: something somebody wants to be so", true),
  label("upstream-issue", "a fault in something depended on", true),
  label(
    "migrated",
    "a row a migration rewrote from an older one, its because naming the old row and the migration",
    false,
    false,
    { because: "needed" },
  ),
  response("accepted", "a receiver takes the message's task or premise", "none"),
  response(
    "declined",
    "a receiver won't take the message's task or premise, and says why",
    "needed",
  ),
  response("questioned", "something in the message is unclear to its receiver", "optional"),
];

/** A label's rules: dalbo's definition's, or `ANY_LABEL`'s for a label dalbo doesn't define. */
export const rulesOf = (word: Label): LabelRules =>
  DEFAULT_LABELS.find((defined) => defined.label === word) ?? ANY_LABEL;

/** A repo's own lists: the words a row of it may take, checked when it's written. */
export interface RepoLists {
  readonly states: readonly SliceState[];
  readonly labels: readonly Label[];
  readonly stages: readonly StageName[];
  readonly measures: readonly MeasureName[];
}

/**
 * The lists a repo starts from: version 1's six states, dalbo's labels, and no stages or measures
 * until slice-003a4 and slice-013b bring theirs, so a write of one is refused, saying the list is
 * empty. A run's `line-<n>` stage is taken on any run (runs.md), whatever the list.
 */
export const DEFAULT_LISTS: RepoLists = {
  states: ["planned", "backlog", "building", "landed-on-parent", "landed-on-main", "dropped"].map(
    (raw) => sliceStateSchema.parse(raw),
  ),
  labels: DEFAULT_LABELS.map((defined) => defined.label),
  stages: [],
  measures: [],
};

/** A stage every run may reach, whatever its list: `line-<n>`, a command block's nth line. */
const LINE_STAGE = /^line-[1-9]\d*$/u;

/**
 * Whether `word` is in `known`: a repo's list, checked at a write. A stage is in it also when it's a
 * `line-<n>`.
 */
export const isKnown = (word: string, known: readonly string[], list: keyof RepoLists): boolean =>
  known.includes(word) || (list === "stages" && LINE_STAGE.test(word));

/** A brand's name, as a field's JSON Schema gives it. */
export const brandNameSchema = defaultBranded("BrandName", z.string()).schema();
export type BrandName = Inferred<typeof brandNameSchema>;

/** Which of a repo's lists a field's words come from, by the field's brand. */
const LIST_OF_BRAND: ReadonlyMap<string, keyof RepoLists> = new Map([
  ["SliceState", "states"],
  ["Label", "labels"],
  ["StageName", "stages"],
  ["MeasureName", "measures"],
]);

/** The list a field of `brand` takes its words from, if any. */
export const listOfBrand = (brand?: BrandName): keyof RepoLists | undefined =>
  brand === undefined ? undefined : LIST_OF_BRAND.get(brand);

/** A row's word not on the repo's list it comes from, refused at write (`VALUE_UNKNOWN`). */
export class ValueUnknown extends Error {
  readonly field: string;
  readonly value: string;
  readonly list: keyof RepoLists;
  constructor(field: string, value: string, list: keyof RepoLists, known: readonly string[]) {
    super(
      `${field}: ${value} isn't on the repo's ${list}: ${known.length === 0 ? "the list is empty" : known.join(", ")}`,
    );
    this.field = field;
    this.value = value;
    this.list = list;
  }
}
