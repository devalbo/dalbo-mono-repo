import { counted, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { agentSchema, commitSchema, runIdSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";
import {
  beforeSchema,
  cacheUsedSchema,
  type RunLogged,
  runShownSchema,
  runTreeSchema,
  startedCommandSchema,
  typedInFolderSchema,
} from "./dalboCheck.contract.ts";

/** slice-003a4: `dalbo runs`, over the log `dalbo check` keeps. By cl-albo1, 2026-12-28: the last part of `dalboCheck.contract.ts`, in a file of its own. */

const unreadableCountSchema = counted("lines that can't be read", z.number().int().min(0));

/** Every run a log has, newest first, and how many of its lines couldn't be read. An `ended` or a `stage` of a run that never began is one of those. */
export type RunsIn = (lines: readonly RunLogged[]) => readonly RunListed[];
export interface LogRead {
  readonly lines: readonly RunLogged[];
  readonly unreadable: Inferred<typeof unreadableCountSchema>;
}

/** A run as `dalbo runs` has it. */
export const runListedSchema = z.strictObject({
  run: runIdSchema,
  who: agentSchema,
  how: runShownSchema,
  commit: commitSchema,
  began: timestampSchema,
  /** Null while it runs, and where its end isn't known. */
  endedAt: timestampSchema.nullable(),
  /** Null for checks named one by one. */
  before: beforeSchema.nullable(),
  tree: runTreeSchema,
  /** Null where the program ended without a word, or had nothing to run. */
  cache: cacheUsedSchema.nullable(),
  /** False where its end couldn't be added to the log: how it ended is from its report. */
  endRecorded: z.boolean(),
  runFor: nonEmptyFreeText("what a run of checks was for").nullable(),
  startedCommand: startedCommandSchema,
  typedInFolder: typedInFolderSchema,
});
export type RunListed = Inferred<typeof runListedSchema>;
/**
 * Whether it's its commit's pass of `step`, as a hand-off asks for `review`'s: passed, whole, `before` that step and no other, `as-committed`, and its `cache`
 * `none` or `allowed`.
 */
export type IsCommitsPass = (run: RunListed, step: Inferred<typeof beforeSchema>) => boolean;

/** What `dalbo runs` asks for. */
export const runsAskedSchema = z.strictObject({
  run: runIdSchema.nullable(),
  commit: commitSchema.nullable(),
  agent: agentSchema.nullable(),
});
export type RunsAsked = Inferred<typeof runsAskedSchema>;

/** `dalbo runs`' own, each exit 2: an id the log hasn't; and a log that's there and can't be read, so it's never taken for "no runs". */
export const runsRefusalSchema = z.enum(["RUN_NOT_FOUND", "RUNS_UNREADABLE"]);
export type RunsRefusal = Inferred<typeof runsRefusalSchema>;
