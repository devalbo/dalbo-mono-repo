import { join } from "node:path";
import type { EvoluSchema } from "../../src/facts/evoluStore.ts";
import { evoluTableOf } from "../../src/facts/evoluTables.ts";
import { KINDS, type Kinds } from "../../src/facts/kinds/all.ts";
import { factTypeNameSchema } from "../../src/facts/schema.ts";
import { migrationsFolderSchema, type SqliteSchema } from "../../src/facts/sqliteStore.ts";
import { sqliteTableOf } from "../../src/facts/sqliteTables.ts";

/**
 * The 36 kinds' tables, SQLite's and Evolu's (slice-003a2a, part 4), for the stores to be tested
 * under the kinds before dalbo opens them (part 5). drizzle-kit reads SQLite's by name, to write
 * `tests/fixtures/kinds-migrations` (`tests/fixtures/drizzle.kinds.config.ts`).
 */

const tableOf = (kind: keyof typeof KINDS) =>
  sqliteTableOf(factTypeNameSchema.parse(kind), KINDS[kind]);

export const sliceAdded = tableOf("sliceAdded");
export const sliceStateSet = tableOf("sliceStateSet");
export const sliceOwnerSet = tableOf("sliceOwnerSet");
export const sliceStartedOnBranch = tableOf("sliceStartedOnBranch");
export const sliceWorkflowSet = tableOf("sliceWorkflowSet");
export const branchMergedIntoSlice = tableOf("branchMergedIntoSlice");
export const planPartWritten = tableOf("planPartWritten");
export const planApproved = tableOf("planApproved");
export const workDone = tableOf("workDone");
export const workAccepted = tableOf("workAccepted");
export const mergeRequested = tableOf("mergeRequested");
export const mergeReviewAsked = tableOf("mergeReviewAsked");
export const mergeReviewed = tableOf("mergeReviewed");
export const rowLabelled = tableOf("rowLabelled");
export const rowBlocked = tableOf("rowBlocked");
export const rowUnblocked = tableOf("rowUnblocked");
export const rowSettled = tableOf("rowSettled");
export const referenceAttached = tableOf("referenceAttached");
export const candidateProposed = tableOf("candidateProposed");
export const candidateIncluded = tableOf("candidateIncluded");
export const candidateReadyToLand = tableOf("candidateReadyToLand");
export const candidateAbandoned = tableOf("candidateAbandoned");
export const candidateLandingTried = tableOf("candidateLandingTried");
export const runStarted = tableOf("runStarted");
export const runStageReached = tableOf("runStageReached");
export const runEnded = tableOf("runEnded");
export const slikWritten = tableOf("slikWritten");
export const slikAnswers = tableOf("slikAnswers");
export const slikAddressedTo = tableOf("slikAddressedTo");
export const slikSeen = tableOf("slikSeen");
export const slikHighlighted = tableOf("slikHighlighted");
export const commandRan = tableOf("commandRan");
export const workSpent = tableOf("workSpent");
export const measured = tableOf("measured");
export const repoNamed = tableOf("repoNamed");
export const agentAdded = tableOf("agentAdded");

/** SQLite's tables for the kinds. */
export const KIND_SQLITE_TABLES = {
  sliceAdded,
  sliceStateSet,
  sliceOwnerSet,
  sliceStartedOnBranch,
  sliceWorkflowSet,
  branchMergedIntoSlice,
  planPartWritten,
  planApproved,
  workDone,
  workAccepted,
  mergeRequested,
  mergeReviewAsked,
  mergeReviewed,
  rowLabelled,
  rowBlocked,
  rowUnblocked,
  rowSettled,
  referenceAttached,
  candidateProposed,
  candidateIncluded,
  candidateReadyToLand,
  candidateAbandoned,
  candidateLandingTried,
  runStarted,
  runStageReached,
  runEnded,
  slikWritten,
  slikAnswers,
  slikAddressedTo,
  slikSeen,
  slikHighlighted,
  commandRan,
  workSpent,
  measured,
  repoNamed,
  agentAdded,
} as const;

/** Evolu's tables for the kinds. */
export const KIND_EVOLU_TABLES = {
  sliceAdded: evoluTableOf(KINDS.sliceAdded),
  sliceStateSet: evoluTableOf(KINDS.sliceStateSet),
  sliceOwnerSet: evoluTableOf(KINDS.sliceOwnerSet),
  sliceStartedOnBranch: evoluTableOf(KINDS.sliceStartedOnBranch),
  sliceWorkflowSet: evoluTableOf(KINDS.sliceWorkflowSet),
  branchMergedIntoSlice: evoluTableOf(KINDS.branchMergedIntoSlice),
  planPartWritten: evoluTableOf(KINDS.planPartWritten),
  planApproved: evoluTableOf(KINDS.planApproved),
  workDone: evoluTableOf(KINDS.workDone),
  workAccepted: evoluTableOf(KINDS.workAccepted),
  mergeRequested: evoluTableOf(KINDS.mergeRequested),
  mergeReviewAsked: evoluTableOf(KINDS.mergeReviewAsked),
  mergeReviewed: evoluTableOf(KINDS.mergeReviewed),
  rowLabelled: evoluTableOf(KINDS.rowLabelled),
  rowBlocked: evoluTableOf(KINDS.rowBlocked),
  rowUnblocked: evoluTableOf(KINDS.rowUnblocked),
  rowSettled: evoluTableOf(KINDS.rowSettled),
  referenceAttached: evoluTableOf(KINDS.referenceAttached),
  candidateProposed: evoluTableOf(KINDS.candidateProposed),
  candidateIncluded: evoluTableOf(KINDS.candidateIncluded),
  candidateReadyToLand: evoluTableOf(KINDS.candidateReadyToLand),
  candidateAbandoned: evoluTableOf(KINDS.candidateAbandoned),
  candidateLandingTried: evoluTableOf(KINDS.candidateLandingTried),
  runStarted: evoluTableOf(KINDS.runStarted),
  runStageReached: evoluTableOf(KINDS.runStageReached),
  runEnded: evoluTableOf(KINDS.runEnded),
  slikWritten: evoluTableOf(KINDS.slikWritten),
  slikAnswers: evoluTableOf(KINDS.slikAnswers),
  slikAddressedTo: evoluTableOf(KINDS.slikAddressedTo),
  slikSeen: evoluTableOf(KINDS.slikSeen),
  slikHighlighted: evoluTableOf(KINDS.slikHighlighted),
  commandRan: evoluTableOf(KINDS.commandRan),
  workSpent: evoluTableOf(KINDS.workSpent),
  measured: evoluTableOf(KINDS.measured),
  repoNamed: evoluTableOf(KINDS.repoNamed),
  agentAdded: evoluTableOf(KINDS.agentAdded),
} as const;

/** SQLite opened under the kinds, with their migration. */
export const KIND_SQLITE: SqliteSchema<Kinds> = {
  facts: KINDS,
  tables: KIND_SQLITE_TABLES,
  migrations: migrationsFolderSchema.parse(
    join(import.meta.dirname, "..", "fixtures", "kinds-migrations"),
  ),
};

/** Evolu opened under the kinds. */
export const KIND_EVOLU: EvoluSchema<Kinds> = { facts: KINDS, tables: KIND_EVOLU_TABLES };
