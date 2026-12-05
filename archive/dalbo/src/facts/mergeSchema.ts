import { z } from "zod";
import { repoSchema } from "./coordSchema.ts";

/**
 * A merge check's progress, as bfg's merge workflow tracks it, with a time on every step: each
 * `dalbo candidate` is an attempt; each of its stages starts and passes or fails; the attempt ends;
 * and `dalbo land` lands it, or refuses. An attempt's number counts the attempts before it on the
 * same main with the same branch tips, as bfg's `.git/bfg-merge-attempts` does.
 */
const text = z.string().min(1);
const at = z.iso.datetime();
const sha = text;

/** The stages of a candidate, in order. Reading the tips is the attempt itself. */
export const MERGE_STAGES = ["build", "prepare", "install", "check", "record"] as const;
export const STAGE_STATES = ["started", "passed", "failed"] as const;
export const MERGE_OUTCOMES = ["passed", "failed"] as const;
export const LAND_OUTCOMES = ["landed", "refused"] as const;

/**
 * A candidate asked for: its branches and message; once read, the main it goes onto, each
 * branch's tip (`branch@sha`, space-separated), and its number. Null when it was refused before its
 * tips could be read (a missing branch, a message with a body): its `mergeEnded` says why.
 */
const mergeAttempt = z.strictObject({
  repo: repoSchema,
  branches: text,
  message: text,
  onto: sha.nullable(),
  tips: text.nullable(),
  attempt: z.number().int().min(1).nullable(),
  at,
});

/**
 * A stage of an attempt starting, passing or failing. `run` names the `dalbo all` run the check
 * stage made, when it made one; `detail` is the merge commit built, the worktree, or why it failed.
 */
const mergeStage = z.strictObject({
  attempt: text,
  stage: z.enum(MERGE_STAGES),
  state: z.enum(STAGE_STATES),
  run: text.nullable(),
  detail: text.nullable(),
  at,
});

/** How an attempt ended: passed (it has a record commit, and can land) or failed, with the code. */
const mergeEnded = z.strictObject({
  attempt: text,
  outcome: z.enum(MERGE_OUTCOMES),
  error: text.nullable(),
  merge: sha.nullable(),
  record: sha.nullable(),
  at,
});

/** `dalbo land`: main fast-forwarded to an attempt's record commit, or refused, with the code. */
const mergeLanded = z.strictObject({
  repo: repoSchema,
  attempt: text.nullable(),
  outcome: z.enum(LAND_OUTCOMES),
  error: text.nullable(),
  main: sha.nullable(),
  at,
});

export const MERGE_SCHEMAS = { mergeAttempt, mergeStage, mergeEnded, mergeLanded } as const;
