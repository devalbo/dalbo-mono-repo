import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import {
  agentSchema,
  commandNameSchema,
  dalboVersionSchema,
  factTypeNameSchema,
  type FilePath,
  heldLockSchema,
  heldStoreSchema,
  pidSchema,
  timestampSchema,
} from "dalbo-facts";
import { z } from "zod";
import type { Report, TroubleAddedUp } from "#src/recording/trouble/trouble.contract.ts";

/** slice-062f's second part, its Design 10: a command that ended with a lock is logged by the next one to have that lock. By cl-albo1, 2026-12-29. In `packages/dalbo/src/recording/trouble/`. */

/** A lock it had as it ended, and since when, as its `holder` note said. */
export const lockLeftSchema = z.strictObject({ lock: heldLockSchema, since: timestampSchema });
export type LockLeft = Inferred<typeof lockLeftSchema>;

/** How many rows of a kind it was writing. */
const manySchema = counted("rows of a kind", z.int().positive());

/** What it was writing, from the write's own note, which only ever adds to a report and never makes one: a write that was refused leaves a note too. */
export const wasWritingSchema = z.strictObject({
  /** The note's own time: with the process, what ties the two. */
  at: timestampSchema,
  dalbo: dalboVersionSchema,
  rows: z.array(z.strictObject({ type: factTypeNameSchema, many: manySchema })).min(1),
  into: z.array(heldStoreSchema).min(2),
  /** Null till a write has dealt with it. `had` is each store that had the whole of it when it was found, and none where it never reached one: a store takes a write whole or not at all, and one of its rows may have been there from before, as a row that waits for its author is (cl-vk7/980). */
  settled: z
    .strictObject({ had: z.array(heldStoreSchema), by: agentSchema, at: timestampSchema })
    .nullable(),
});
export type WasWriting = Inferred<typeof wasWritingSchema>;

/**
 * A killed command's report: a file of its own in `trouble/`, and never a trouble in another's, since an older dalbo passes over the whole of a report it can't read. **`killed` means "it ended with a lock":** a kill, Ctrl-C,
 * a crash and a power cut all look the same.
 *
 * Three ways it isn't as slice-033d's reports are:
 * - **nothing is said of it on stderr;**
 * - **the file is `<the earliest since>-<the killed process>.json`,** by when it had the lock and not when it was told, and `--since`, the 14 days and the 200 a day go by that;
 * - **`inWords` is of the killed command,** and says who found it.
 *
 * With a test's store there's none, as with any report, but where the test gives its limits.
 */
export const killedReportSchema = z.strictObject({
  is: z.literal("killed"),
  process: pidSchema,
  clanker: agentSchema.nullable(),
  /** Its name alone, none of its words. */
  command: commandNameSchema,
  /** Each lock it had, once. */
  locks: z
    .array(lockLeftSchema)
    .min(1)
    .refine((all) => new Set(all.map(({ lock }) => lock)).size === all.length, {
      error: "a lock is there twice",
    }),
  /** Null where it had no write under way. */
  writing: wasWritingSchema.nullable(),
  /** Who had the lock next, a read or a write. **`dalbo` is the finder's:** which one was killed is known only by `writing`. */
  found: z.strictObject({
    at: timestampSchema,
    process: pidSchema,
    clanker: agentSchema.nullable(),
    command: commandNameSchema,
    dalbo: dalboVersionSchema,
  }),
  inWords: shownWordsSchema,
});
export type KilledReport = Inferred<typeof killedReportSchema>;

/**
 * The log, by a port. **None of these ever throws,** and none changes what a command does.
 *
 * - `found` is called by whoever has just had `lock`, before its own `holder` note is written: it reads the notes of all three locks, then looks for a report with this lock, process and `since`, and files one if there's none, made only where no file has its name, in one step. A note older than reports are kept isn't filed.
 *   **In that order,** so two finders under two locks come to one file.
 * - `settled` is called by the write that finished what was left, or found that no store had it: it puts that in the report of the same process and write, and does nothing where there's none.
 */
export interface KilledLog {
  readonly found: (lock: LockLeft["lock"]) => Promise<void>;
  readonly settled: (
    write: Pick<KilledReport, "process"> & Pick<WasWriting, "at">,
    how: NonNullable<WasWriting["settled"]>,
  ) => Promise<void>;
}

/** The killed of one command, in `dalbo usage --trouble`: its longest and its two of who held most are shown blank, since none of it is known. Most first, after the other troubles. */
export const killedRowSchema = z.strictObject({
  command: commandNameSchema,
  reports: counted("reports of a killed command", z.int().positive()),
  /** The file of the last of them. */
  latest: shownWordsSchema,
});
export type KilledRow = Inferred<typeof killedRowSchema>;

/** A report of either kind. */
export type EitherReport = Report | KilledReport;

/** Each file of either kind, by its name; null for one that couldn't be read. */
export type BothKinds = ReadonlyMap<FilePath, EitherReport | null>;

/** What's in the folder: each file from a time on, by its name's. It never throws. */
export interface ReportsThere {
  readonly all: (since: Report["at"] | null) => Promise<BothKinds>;
}

/** All of it added up. */
export interface BothAddedUp extends TroubleAddedUp {
  readonly killed: readonly KilledRow[];
}
export type AddedUpWithKilled = (files: BothKinds) => BothAddedUp;
