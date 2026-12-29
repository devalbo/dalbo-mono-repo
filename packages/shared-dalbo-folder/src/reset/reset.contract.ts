import { counted, defaultBranded, type Inferred, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { checkRunSchema, recordFormatSchema } from "#src/sharedRecord.contract.ts";

/** What `pnpm workers:reset` finds and does. By cl-albo1, 2026-12-28. In `packages/shared-dalbo-folder/src/reset/`. It opens the record by none of the ways a suite does, since those are what may be failing. */

/** What was wrong. `nothing-found`: it reads well, and is put right all the same, since what's wrong may be what nobody looks for. */
export const wasWrongSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("nothing-found") }),
  /** A row, or a table that isn't there: in the reader's own words, which name both. */
  z.strictObject({ is: z.literal("not-readable"), said: shownWordsSchema }),
  /** SQLite itself can't use the file. */
  z.strictObject({ is: z.literal("not-sqlite"), said: shownWordsSchema }),
]);
export type WasWrong = Inferred<typeof wasWrongSchema>;

/** One that's running, known by the file it holds locked and by nothing in the record. `what` is from the record or the view of it, and null where neither can say. */
export const stillRunningSchema = z.strictObject({
  pid: counted("a process", z.int().positive()),
  /** Null where its file can't be looked at: it's taken as running. */
  quietForSeconds: counted("seconds", z.int().min(0)).nullable(),
  /** By `workers:tidy`'s own measure: a person may end it. Null where its file can't be looked at, so it can't be told, and a person is asked. */
  stuck: z.boolean().nullable(),
  /** `DALBO_CLANKER` as the record or its view has it. */
  who: checkRunSchema.shape.who,
  what: shownWordsSchema.nullable(),
});
export type StillRunning = Inferred<typeof stillRunningSchema>;

/** Where the old record was copied to, by its place in the machine's folder: never deleted by us. */
export const keptAsideSchema = defaultBranded(
  "KeptAside",
  z.string().regex(/^put-aside\/\d{4}-\d{2}-\d{2}T[\d-]+Z$/u),
).schema();
export type KeptAside = Inferred<typeof keptAsideSchema>;

/** How the usual times came through: a dalbo that doesn't know them can't copy them, and they're gathered again. */
export const usualTimesSchema = z.enum(["copied", "none-there", "not-readable", "not-known-here"]);
export type UsualTimes = Inferred<typeof usualTimesSchema>;

/** It exits 0 for `put-right` and `another-did`, and 1 for the rest. `another-did`: it waited for another reset, which has put the record right, so it did nothing. */
export const resetEndedSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("put-right"),
    was: wasWrongSchema,
    aside: keptAsideSchema,
    /** The format it was made at: this dalbo's own. */
    format: recordFormatSchema.shape.format,
    usualTimes: usualTimesSchema,
  }),
  z.strictObject({ is: z.literal("refused"), running: z.array(stillRunningSchema).min(1) }),
  /** The record is closed to this dalbo, as to any suite of its: merge `main` there. */
  z.strictObject({ is: z.literal("needs-newer"), format: recordFormatSchema.shape.oldestAllowed }),
  /** Somebody had it for as long as it may wait. `aside` is null where nothing was changed. Else the file couldn't be written over, so it's been cut to nothing: here's its copy, and it's to be run again. */
  z.strictObject({ is: z.literal("record-busy"), aside: keptAsideSchema.nullable() }),
  z.strictObject({ is: z.literal("another-did") }),
]);
export type ResetEnded = Inferred<typeof resetEndedSchema>;
