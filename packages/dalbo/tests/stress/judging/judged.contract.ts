import { defaultBranded, type Inferred } from "dalbo-brands";
import { exitCodeSchema } from "dalbo-facts";
import { z } from "zod";
import { afterKillSchema, storeSetNameSchema } from "./daily.contract.ts";

/**
 * What says whether one try of a stress case went right (slice-031e, DAILY-01b), apart from the case that makes it, so
 * each fault can be given to it: a case that can't fail is no test. Written by cl-vk7 with its tests, before the build.
 */

/** One command of a try, as it ended. */
export const ranSchema = z.strictObject({
  typed: defaultBranded("TypedLine", z.string().min(1)).schema(),
  /** Null where a signal ended it. */
  exit: exitCodeSchema.nullable(),
  /** Killed by the try, at its bound. */
  pastItsBound: z.boolean(),
  stdout: defaultBranded("RanStdout", z.string()).schema(),
  stderr: defaultBranded("RanStderr", z.string()).schema(),
});
export type Ran = Inferred<typeof ranSchema>;

/** A message as a try sent it, and as a store has it: its number is its author's own count. */
export const askedSchema = z.strictObject({
  by: defaultBranded("StressAuthor", z.string().min(1)).schema(),
  words: defaultBranded("StressWords", z.string().min(1)).schema(),
});
export const heldMessageSchema = askedSchema.extend({
  number: defaultBranded("HeldNumber", z.int().positive()).schema(),
});
const storeNameSchema = storeSetNameSchema.exclude(["all-together"]);

export const tryFaultSchema = z.strictObject({
  is: z.enum([
    "refused",
    "past-its-bound",
    "said-on-stderr",
    "lost",
    "kept-twice",
    "not-sent",
    "number-twice",
    "stores-differ",
    "broken",
    "half-there",
    "record-lost",
    "not-killed",
    "nothing-looked-at",
    "held-too-long",
    "pages-differ",
  ]),
  /** The store it's in; null for a command's, or where no one store is at fault. */
  store: storeNameSchema.nullable(),
  /** For a reader: the command, the message, the number. */
  what: defaultBranded("FaultWords", z.string().min(1)).schema(),
});
export type TryFault = Inferred<typeof tryFaultSchema>;

/** STRESS-01, 01b, 02, 03, 05 and 05b: every command of a try, every message it sent, and what each store has after. */
export const sendsTriedSchema = z.strictObject({
  ran: z.array(ranSchema),
  asked: z.array(askedSchema),
  /** The try's messages alone: one sent before it is no part of it, but for its number. */
  before: z.array(heldMessageSchema),
  held: z.array(z.strictObject({ store: storeNameSchema, has: z.array(heldMessageSchema) })),
});
/** No fault: the try went right. A store set with no store, or a try with no command or no message, is a fault. */
export type JudgeSends = (tried: Inferred<typeof sendsTriedSchema>) => readonly TryFault[];

/** STRESS-04, the commands after a kill: `slices`; `facts copy` and `slices` again where it named that; then a write. */
export const afterRunsSchema = z.strictObject({
  slices: ranSchema,
  copied: z.strictObject({ copy: ranSchema, slices: ranSchema }).nullable(),
  write: ranSchema,
});
export type JudgeAfterKill = (
  runs: Inferred<typeof afterRunsSchema>,
) => Inferred<typeof afterKillSchema>;

/** How many of the killed write's rows each store has. */
const rowsHeldSchema = z.array(
  z.strictObject({
    store: storeNameSchema,
    rows: defaultBranded("RowsHeld", z.int().nonnegative()).schema(),
  }),
);
/**
 * STRESS-04, whole: how it went on, how many rows a whole write makes, and what each store has of the killed one's, looked
 * at twice. After the read the stores may differ, where it said that the next write finishes it (slice-062g); after that
 * write they never may.
 */
export const killedTriedSchema = z.strictObject({
  after: afterKillSchema,
  whole: defaultBranded("RowsOfAWrite", z.int().positive()).schema(),
  afterRead: rowsHeldSchema,
  afterWrite: rowsHeldSchema,
  /** What's new after that write and wasn't at the read: its own rows, whole in every store, or a row that turned up late. */
  nextWrite: rowsHeldSchema,
});
export type JudgeKilled = (tried: Inferred<typeof killedTriedSchema>) => readonly TryFault[];

/** STRESS-02: how many of the try's commands each store has a record of, of how many were run. */
export const recordsKeptSchema = z.strictObject({
  run: defaultBranded("CommandsRun", z.int().positive()).schema(),
  kept: z.array(
    z.strictObject({
      store: storeNameSchema,
      records: defaultBranded("RecordsKept", z.int().nonnegative()).schema(),
    }),
  ),
});
export type JudgeRecords = (tried: Inferred<typeof recordsKeptSchema>) => readonly TryFault[];
