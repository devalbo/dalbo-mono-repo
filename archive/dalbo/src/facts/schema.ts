import { z } from "zod";
import { runSourceSchema } from "../schemas/history.ts";
import { CHECK_STATUSES } from "../schemas/result.ts";
import { agentSchema, COORD_SCHEMAS, repoSchema } from "./coordSchema.ts";
import { MERGE_SCHEMAS } from "./mergeSchema.ts";
import { SLOT_SCHEMAS } from "./slotSchema.ts";

/**
 * The facts dalbo keeps: one Zod schema per type, the only definition of what a fact holds. Each
 * store maps these onto its own tables, and a test checks that every store's columns are exactly
 * these fields. A fact is written once and never changed; anything nested is a fact of its own
 * (a task run's counts are `taskCount` facts that name it).
 */
const text = z.string().min(1);
/** A time: ISO, in UTC (`2026-12-03T21:18:10.001Z`), as `utcOf` makes it. */
const at = z.iso.datetime();
const count = z.number().int().nonnegative();

/**
 * What a task run's check found: the result file's status, or `missing` when the check is one of
 * dalbo's but left no result file (it crashed, or was killed, before writing one).
 */
export const FACT_CHECK_STATUSES = [...CHECK_STATUSES, "missing"] as const;

/** How a run ended: its verdict, or `unable` when dalbo couldn't judge it (`error` says why). */
export const RUN_OUTCOMES = ["passed", "failed", "unable"] as const;

/**
 * A run dalbo began (`dalbo all`), written before moon starts. A run with no `runEnded` naming it
 * never finished: it was aborted, or it's still going.
 */
const runStarted = z.strictObject({
  /** The repo it ran in (coordSchema.ts, `repoSchema`). */
  repo: repoSchema,
  at,
  source: runSourceSchema,
  machine: text,
  worktree: text,
  commit: text,
  pid: count,
  /** Who runs it: the `--author` given, or else the worktree's folder name (an agent's own). */
  owner: text,
  /** The moon targets asked for, space-separated (`:typecheck :lint`). */
  targets: text,
  force: z.boolean(),
});

/**
 * How a run ended, written last. `tasks` is how many task runs it recorded, so a run whose task
 * facts didn't all arrive shows as incomplete. `cached` of them came from moon's cache, which
 * saved `savedMs`: each cached check's own time, less what the hit cost (null when no cached task
 * was a check with a time).
 */
const runEnded = z.strictObject({
  run: text,
  at,
  outcome: z.enum(RUN_OUTCOMES),
  error: text.nullable(),
  tasks: count,
  cached: count,
  savedMs: count.nullable(),
});

/**
 * One task in one moon run: what it cost, and what the check found when it was a dalbo check.
 * `run` names the `runStarted` it belongs to, or is null when `dalbo record` followed a moon run
 * dalbo didn't start. `checkStatus` is null for a task that isn't a dalbo check.
 */
const taskRun = z.strictObject({
  repo: repoSchema,
  run: text.nullable(),
  /** When it finished. */
  at,
  /** When it started, when moon said; null for rows recorded before moon's start was kept. */
  startedAt: at.nullable(),
  project: text,
  task: text,
  ms: count,
  cached: z.boolean(),
  status: text,
  source: runSourceSchema,
  machine: text,
  worktree: text,
  commit: text,
  checkStatus: z.enum(FACT_CHECK_STATUSES).nullable(),
  exceptions: count.nullable(),
  realMs: count.nullable(),
});

/** One of a checked task run's counts, by name (`errors: 0`). */
const taskCount = z.strictObject({
  taskRun: text,
  counter: text,
  value: z.number(),
});

/**
 * One code smell a lint task run found: a place past one of the repo's smell thresholds
 * (`.oxlintrc.smells.json`). `value` is the measure (lines, complexity, parameters), when the
 * message gives one; `file` is relative to the package.
 */
const smell = z.strictObject({
  taskRun: text,
  file: text,
  rule: text,
  line: count.nullable(),
  column: count.nullable(),
  value: count.nullable(),
  message: text,
});

export const FACT_SCHEMAS = {
  runStarted,
  runEnded,
  taskRun,
  taskCount,
  smell,
  ...COORD_SCHEMAS,
  ...SLOT_SCHEMAS,
  ...MERGE_SCHEMAS,
} as const;

export type FactType = keyof typeof FACT_SCHEMAS;

/** The coordination facts' types (coordSchema.ts): slices, agents, roles, hand-offs, messages. */
export const COORD_TYPES = [
  "area",
  "profile",
  "slice",
  "sliceUpdate",
  "sliceLink",
  "roadmapPlaced",
  "agentState",
  "role",
  "handOff",
  "verdict",
  "message",
  "ack",
  "belief",
] as const satisfies readonly (keyof typeof COORD_SCHEMAS)[];
export type CoordType = (typeof COORD_TYPES)[number];

/** The slot and lock facts' types (slotSchema.ts). */
export const SLOT_TYPES = [
  "resource",
  "claim",
  "waiting",
  "release",
  "renewal",
] as const satisfies readonly (keyof typeof SLOT_SCHEMAS)[];
export type SlotType = (typeof SLOT_TYPES)[number];

/** The merge check's facts (mergeSchema.ts). */
export const MERGE_TYPES = [
  "mergeAttempt",
  "mergeStage",
  "mergeEnded",
  "mergeLanded",
] as const satisfies readonly (keyof typeof MERGE_SCHEMAS)[];
export type MergeType = (typeof MERGE_TYPES)[number];

export const FACT_TYPES = [
  "runStarted",
  "runEnded",
  "taskRun",
  "taskCount",
  "smell",
  ...COORD_TYPES,
  ...SLOT_TYPES,
  ...MERGE_TYPES,
] as const satisfies readonly FactType[];
export const factTypeSchema = z.enum(FACT_TYPES);

export type FactBody<T extends FactType> = z.infer<(typeof FACT_SCHEMAS)[T]>;

/** A fact as written: its type and its fields. */
export const factSchema = z.discriminatedUnion("type", [
  runStarted.extend({ type: z.literal("runStarted") }),
  runEnded.extend({ type: z.literal("runEnded") }),
  taskRun.extend({ type: z.literal("taskRun") }),
  taskCount.extend({ type: z.literal("taskCount") }),
  smell.extend({ type: z.literal("smell") }),
  COORD_SCHEMAS.area.extend({ type: z.literal("area") }),
  COORD_SCHEMAS.profile.extend({ type: z.literal("profile") }),
  COORD_SCHEMAS.slice.extend({ type: z.literal("slice") }),
  COORD_SCHEMAS.sliceUpdate.extend({ type: z.literal("sliceUpdate") }),
  COORD_SCHEMAS.sliceLink.extend({ type: z.literal("sliceLink") }),
  COORD_SCHEMAS.roadmapPlaced.extend({ type: z.literal("roadmapPlaced") }),
  COORD_SCHEMAS.agentState.extend({ type: z.literal("agentState") }),
  COORD_SCHEMAS.role.extend({ type: z.literal("role") }),
  COORD_SCHEMAS.handOff.extend({ type: z.literal("handOff") }),
  COORD_SCHEMAS.verdict.extend({ type: z.literal("verdict") }),
  COORD_SCHEMAS.message.extend({ type: z.literal("message") }),
  COORD_SCHEMAS.ack.extend({ type: z.literal("ack") }),
  COORD_SCHEMAS.belief.extend({ type: z.literal("belief") }),
  SLOT_SCHEMAS.resource.extend({ type: z.literal("resource") }),
  SLOT_SCHEMAS.claim.extend({ type: z.literal("claim") }),
  SLOT_SCHEMAS.waiting.extend({ type: z.literal("waiting") }),
  SLOT_SCHEMAS.release.extend({ type: z.literal("release") }),
  SLOT_SCHEMAS.renewal.extend({ type: z.literal("renewal") }),
  MERGE_SCHEMAS.mergeAttempt.extend({ type: z.literal("mergeAttempt") }),
  MERGE_SCHEMAS.mergeStage.extend({ type: z.literal("mergeStage") }),
  MERGE_SCHEMAS.mergeEnded.extend({ type: z.literal("mergeEnded") }),
  MERGE_SCHEMAS.mergeLanded.extend({ type: z.literal("mergeLanded") }),
]);
export type Fact = z.infer<typeof factSchema>;

/** Who wrote a fact: an agent's name, as given with `--author`. */
export const authorSchema = agentSchema;

/** A fact as a store keeps it: its id (from its content) and who wrote it first, if anyone said. */
/** One type's facts, with the type. */
export type FactOf<T extends FactType> = Extract<Fact, { type: T }>;

export type Stored<T extends FactType> = FactBody<T> & {
  readonly id: string;
  readonly author: string | null;
};
