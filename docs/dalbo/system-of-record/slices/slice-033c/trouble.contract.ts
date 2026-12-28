import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import {
  agentSchema,
  commandNameSchema,
  dalboVersionSchema,
  type DurationMs,
  durationMsSchema,
  type FilePath,
  type HeldLock,
  heldLockSchema,
  timestampSchema,
} from "dalbo-facts";
import { z } from "zod";

/**
 * slice-033c, amended: what dalbo says when it's in trouble (devalbo, 2026-12-27: "how hard would it be to assign blame to the lock holding dalbo?"; "if the tool is having
 * issues, we should be able to report basic info on it"). By cl-albo1, 2026-12-27. The note is in `packages/facts/src/stores/`, the report in `packages/dalbo/src/recording/trouble/`.
 *
 * **Nothing here is in a store,** so no store's format changes, and an older dalbo reads what this one leaves. Nor does it decide anything: a note or a report that can't be
 * written changes nothing a command does.
 */

const processSchema = counted("a process's number", z.int().positive());

/**
 * Who has a lock, in a small file beside it, `<the lock's file>.holder.json`: written once the lock is had, removed just before it's let go. **It's a note, and never the lock.** It can't be
 * in the lock's own file, which nobody else can read while it's held. `clanker` is `DALBO_CLANKER`, null where it's unset. The command's name alone, none of its words.
 */
export const holderSchema = z.strictObject({
  process: processSchema,
  clanker: agentSchema.nullable(),
  command: commandNameSchema,
  since: timestampSchema,
});
export type Holder = Inferred<typeof holderSchema>;

/** The notes, by a port. **`who` is null where nobody can be named:** no note, one that can't be read, or one whose process has gone. None of the three ever throws. */
export interface HolderNotes {
  readonly had: (lock: HeldLock, holder: Holder) => Promise<void>;
  readonly letGo: (lock: HeldLock) => Promise<void>;
  readonly who: (lock: HeldLock) => Promise<Holder | null>;
}

/** How often one that waits for a file's lock looks at the note: each tenth try. So a hold shorter than this may go unseen, and what's said is "at least". */
export const LOOKS_EVERY_MS = 200;

/** One hold as a waiter saw it: whose, and from the first look that had it to the last. Two holds by one process are two, by `since`. */
export const seenHoldingSchema = z.strictObject({
  holder: holderSchema,
  seenForMs: durationMsSchema,
});
export type SeenHolding = Inferred<typeof seenHoldingSchema>;

/** Every hold that was seen in one wait, in order. **One long hold and many short ones are two different faults,** and the last alone would often blame the wrong one. */
export const waitSeenSchema = z.strictObject({
  lock: heldLockSchema,
  waitedMs: durationMsSchema,
  seen: z.array(seenHoldingSchema),
});
export type WaitSeen = Inferred<typeof waitSeenSchema>;

/**
 * How long a command may take before dalbo reports it, in its catalog entry as `"longest"`. **Never left out,** so a new command can't be added without one (devalbo, 2026-12-27: "maybe
 * each command should have a "max allowed" length"). `ownMs` is its whole time less what it waited for locks, since one that waited 9 s for another isn't the slow one. `why` is where the
 * numbers come from. `none` is for what runs till it's stopped, or as long as what it's given.
 */
export const longestSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("ms"),
    ownMs: durationMsSchema,
    holdMs: durationMsSchema,
    why: shownWordsSchema,
  }),
  z.strictObject({ is: z.literal("none"), why: shownWordsSchema }),
]);
export type Longest = Inferred<typeof longestSchema>;

/** Why a report is made. A refusal that's the asker's to put right, as a wrong word, is none of these. */
export const troubleSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("lock-refused"), lock: heldLockSchema }),
  z.strictObject({ is: z.literal("held-too-long"), lock: heldLockSchema, ms: durationMsSchema }),
  /** Its own time went past `ownMs`: told while it runs, and the same file written over as it ends. */
  z.strictObject({ is: z.literal("too-slow"), ownMs: durationMsSchema }),
  z.strictObject({
    is: z.literal("store-fault"),
    code: z.enum(["STORE_WRITE_FAILED", "STORE_PARITY"]),
  }),
  /** Thrown, and no refusal dalbo knows. */
  z.strictObject({ is: z.literal("unknown-error"), said: shownWordsSchema }),
]);
export type Trouble = Inferred<typeof troubleSchema>;

const bytesSchema = counted("bytes of memory", z.number().int().nonnegative());
const coresSchema = counted("a computer's cores", z.int().positive());
/** The computer as the report is made. `diskWriteMs` is one small file written and flushed, beside the reports; null where it couldn't be. `load` is over the last minute. */
export const computerSchema = z.strictObject({
  load: counted("processes wanting a core", z.number().nonnegative()),
  cores: coresSchema,
  freeMemory: bytesSchema,
  diskWriteMs: durationMsSchema.nullable(),
});
export type Computer = Inferred<typeof computerSchema>;

/**
 * A report: `trouble/<when>-<process>.json` in dalbo's own folder for this repo, beside the store and never in it, since the store may be what's stuck. **None of the command's words are
 * in it,** nor any message's text: its name alone. `timings` are the lines `DALBO_TIMINGS` prints, as far as it had got.
 */
export const reportSchema = z.strictObject({
  at: timestampSchema,
  process: processSchema,
  clanker: agentSchema.nullable(),
  command: commandNameSchema,
  dalbo: dalboVersionSchema,
  ended: z.boolean(),
  troubles: z.array(troubleSchema).min(1),
  tookMs: durationMsSchema,
  waits: z.array(waitSeenSchema),
  timings: z.array(shownWordsSchema),
  computer: computerSchema,
});
export type Report = Inferred<typeof reportSchema>;

/** The newest kept; as one more is written the oldest goes. A few KB each, so under 1 MB. In the five days to 2026-12-27, 39 commands were refused a lock, so this is some two weeks of those. */
export const REPORTS_KEPT = 100;

/** What each report says on stderr, once, whatever its troubles: what's wrong in a few words, and the file. What the command prints, and how it ends, are as they'd have been. */
export type ReportLine = (report: Report, file: FilePath) => Inferred<typeof shownWordsSchema>;
/** Who had it, for `STORE_LOCKED`'s own words: "cl-rp1's `sliks tx`, all of it", or "at least 7 dalbos, none for more than 1.4 s". Null where nobody was seen. */
export type HeldBy = (wait: WaitSeen) => Inferred<typeof shownWordsSchema> | null;
/** The timer's: how long till it's worth looking again, by what it's had of its own; null once it's past. */
export type LooksAgainIn = (longest: Longest, ownSoFar: DurationMs) => DurationMs | null;
