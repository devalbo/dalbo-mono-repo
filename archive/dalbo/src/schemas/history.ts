import { z } from "zod";
import { checkStatusSchema } from "./result.ts";

export const RUN_SOURCES = ["local", "worktree", "ci"] as const;
export const runSourceSchema = z.enum(RUN_SOURCES);
export type RunSource = z.infer<typeof runSourceSchema>;

/** What the check found, when the task was a dalbo check: the result file's summary. */
export const historyFindingSchema = z.strictObject({
  status: checkStatusSchema,
  counts: z.record(z.string(), z.number()),
  exceptions: z.number().int().nonnegative(),
  realMs: z.number().int().nonnegative(),
});
export type HistoryFinding = z.infer<typeof historyFindingSchema>;

/**
 * One task run, one line of the history. `ms` is what this run cost (a cache hit costs little);
 * `finding.realMs` is what the check cost when it last really ran.
 *
 * - `run` names the run `dalbo all` began (its `runStarted` fact), when it began one.
 * - `resultMissing` marks a dalbo check that left no result file: it crashed or was killed before
 *   writing one, so it has no finding, and that's a finding in itself.
 */
export const historyRowSchema = z.strictObject({
  run: z.string().min(1).optional(),
  /** When it finished (ISO, UTC); rows before 2026-12-03 have moon's time without its zone. */
  at: z.string().min(1),
  /** When it started (ISO, UTC), when moon said. */
  startedAt: z.string().min(1).optional(),
  project: z.string().min(1),
  task: z.string().min(1),
  ms: z.number().int().nonnegative(),
  cached: z.boolean(),
  status: z.string().min(1),
  finding: historyFindingSchema.optional(),
  resultMissing: z.literal(true).optional(),
  source: runSourceSchema,
  machine: z.string().min(1),
  worktree: z.string().min(1),
  commit: z.string().min(1),
});
export type HistoryRow = z.infer<typeof historyRowSchema>;
