import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The lists a row's words come from (slice-003a2a; `docs/guide/data/README.md`, The closed lists, on
 * `records`): dalbo's own, each a `z.enum`, so a value not in one doesn't compile and isn't stored.
 * A repo's own (its states, labels, stages and measures) are in ../repoLists/: checked when a row is
 * written, never when it's read.
 */

/** Every kind of row, by name: what `aboutKind` and the like name. */
export const rowKindSchema = z.enum([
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
]);
export const ROW_KINDS = rowKindSchema.options;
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
