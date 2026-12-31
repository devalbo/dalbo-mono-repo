import type { StepKind } from "#src/recording/usage/commandTimes.contract.ts";
import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import {
  agentSchema,
  commandNameSchema,
  dalboVersionSchema,
  type DurationMs,
  durationMsSchema,
  type FilePath,
  heldLockSchema,
  heldStoreSchema,
  pidSchema,
  timestampSchema,
  waitSeenSchema,
} from "dalbo-facts";
import { sqliteNumberSchema, storeProblemSchema, whereSchema } from "dalbo-store-interface";
import { z } from "zod";
import { writingSchema } from "./storeFault.contract.ts";

/**
 * slice-033d: what dalbo says when it's in trouble (devalbo, 2026-12-27: "how hard would it be to assign blame to the lock holding dalbo?"; "if the tool is having
 * issues, we should be able to report basic info on it"). By cl-albo1, 2026-12-27, the third version; and what its trial showed was missing, 2026-12-28 (cl-vk7/720, cl-rv1/871). In `packages/dalbo/src/recording/trouble/`. Who has a lock is slice-033d1's, `holder.contract.ts`, and comes from `dalbo-facts`.
 * slice-033d2, the leftovers of it, by cl-albo1, 2026-12-28: `whereSchema`, `writingSchema`, `allowed` and `inWords` (cl-vk7/748#1 to #3).
 *
 * **Nothing here is in a store,** so no store's format changes, and an older dalbo reads what this one leaves. Nor does it decide anything: a report that can't be
 * written changes nothing a command does.
 */

/**
 * How long a command may take before dalbo reports it, in its catalog entry as `"longest"`. **Never left out,** so a new command can't be added without one (devalbo, 2026-12-27: "maybe
 * each command should have a "max allowed" length"). `ownMs` is its whole time less what it waited for locks, since one that waited 9 s for another isn't the slow one. `why` is where the
 * numbers come from. `none` is for what runs till it's stopped, as long as what it's given, or till a person has answered, as `init` does (cl-rp1/799#6): **it has a longest hold all the same,** since `cmd` writes as any command does (cl-rv1/800).
 */
export const longestSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("ms"),
    ownMs: durationMsSchema,
    holdMs: durationMsSchema,
    why: shownWordsSchema,
  }),
  z.strictObject({ is: z.literal("none"), holdMs: durationMsSchema, why: shownWordsSchema }),
]);
export type Longest = Inferred<typeof longestSchema>;

const placeSchema = shownWordsSchema;
/** A row a store wouldn't take, so that a fault left by another run isn't put down to this one (cl-vk7/681). `dalbo` is that of the run that made it, null where it isn't kept. */
export const rowAtFaultSchema = z.strictObject({
  type: shownWordsSchema,
  author: agentSchema,
  at: timestampSchema,
  dalbo: dalboVersionSchema.nullable(),
});
export type RowAtFault = Inferred<typeof rowAtFaultSchema>;

/** A wait that's a trouble though the lock was had: half of what anyone waits. Many short holds are seen there and nowhere else. */
export const LONG_WAIT_MS = durationMsSchema.parse(5000);

/** Why a report is made. A refusal that's the asker's to put right, as a wrong word, is none of these. */
export const troubleSchema = z.discriminatedUnion("is", [
  /** The pages' lock isn't one: whoever gives up on it leaves the pages to the next, and nobody's refused. A long wait for it is `waited-long`. */
  z.strictObject({ is: z.literal("lock-refused"), lock: heldLockSchema.exclude(["pages"]) }),
  z.strictObject({ is: z.literal("waited-long"), lock: heldLockSchema, ms: durationMsSchema }),
  /** `ms` is less what was waited in it for another lock. One still going that's over its time is told too, by its time so far. Left by the holder; `since` is its note's, by which a waiter's report is found. */
  z.strictObject({
    is: z.literal("held-too-long"),
    lock: heldLockSchema,
    ms: durationMsSchema,
    since: timestampSchema,
  }),
  /** Its own time went past `ownMs`: told while it runs, and the same file written over as it ends. */
  z.strictObject({ is: z.literal("too-slow"), ownMs: durationMsSchema }),
  z.strictObject({
    is: z.literal("store-fault"),
    code: z.enum(["STORE_WRITE_FAILED", "STORE_PARITY", "STORE_UNREADABLE"]),
    /** Which store, always; both where they differ and neither is the one. A path is a store's own, so it says which. */
    stores: z.array(heldStoreSchema).min(1),
    problem: storeProblemSchema,
    /** `problem` in words, by `problemSaid`: dalbo's own, and never what the error said, which can quote what it was given. */
    message: shownWordsSchema,
    /** Null for `STORE_UNREADABLE`, always: no row was got. */
    row: rowAtFaultSchema.nullable(),
    /** Null where it can't be told; left out by an older dalbo alone. */
    where: whereSchema.nullable().optional(),
    /** Null where nothing was being written; left out by an older dalbo alone. */
    writing: writingSchema.nullable().optional(),
  }),
  /** Thrown, and no refusal dalbo knows. **Never what it said, which can quote a message's text** (cl-vk7/678, cl-rp1/756): its name, its code, and where in our own files. */
  z.strictObject({
    is: z.literal("unknown-error"),
    name: shownWordsSchema,
    code: shownWordsSchema.nullable(),
    /** Null where it isn't SQLite's. */
    sqliteNumber: sqliteNumberSchema.nullable(),
    /** Empty where what it said isn't in its stack as it stands, since a line of it could then be taken for a place (cl-vk7/719#1). */
    where: z.array(placeSchema),
  }),
  /** The process ended with the command not done, as Node ends one that waits for what never comes. One that's killed, or stopped by Ctrl-C, leaves nothing. */
  z.strictObject({ is: z.literal("nothing-left-to-wait-for") }),
]);
export type Trouble = Inferred<typeof troubleSchema>;

const goneThroughSchema = counted("rows or files a step went through", z.int().nonnegative());
const timesSchema = counted("how many times a step was done", z.int().positive());
/**
 * A step of a hold, or of the command outside one: `DALBO_TIMINGS`' own labels, but a program run as it was given, by `dalbo cmd`, is its name alone, `git`, since its next word was typed. `through` is null where there's
 * nothing to count. **Counts, and never which.** `ms` is the time at least one of them was going, so two side by side aren't counted twice. **`inside` is the step it was done in, null for none:** `sqlite writeHeld` has Evolu's
 * write in it, and would be blamed for it (cl-rv1/800). The same step in two others is two rows.
 * **`ended` is false where one of its times was still going as the report was made,** with that one's time so far in `ms`: in a command that's stuck, it's the one that's wanted.
 */
export const stepSchema = z.strictObject({
  step: shownWordsSchema,
  inside: shownWordsSchema.nullable(),
  times: timesSchema,
  ms: durationMsSchema,
  ended: z.boolean(),
  through: goneThroughSchema.nullable(),
});
export type Step = Inferred<typeof stepSchema>;
/** One hold: its time, its steps, and **the time that no step covers, by when each began and ended,** worked out here and never left to be (cl-rv1/794). Never the hold less their sum, since they overlap. **One still going is here too, `ended` false,** its times so far, and its steps in it and never in `outside`. */
export const holdSchema = z.strictObject({
  lock: heldLockSchema,
  since: timestampSchema,
  ended: z.boolean(),
  ms: durationMsSchema,
  waitedInsideMs: durationMsSchema,
  steps: z.array(stepSchema),
  inNoStepMs: durationMsSchema,
});
export type Hold = Inferred<typeof holdSchema>;

const coresSchema = counted("a computer's cores", z.int().positive());
/** The computer as the report is made. `diskWriteMs` is the report's own first write, flushed as Node does it, put in by a second, which takes its place whole, by a rename; null where that couldn't be. `load` is over the last minute. */
export const computerSchema = z.strictObject({
  load: counted("processes wanting a core", z.number().nonnegative()),
  cores: coresSchema,
  diskWriteMs: durationMsSchema.nullable(),
});
export type Computer = Inferred<typeof computerSchema>;

/**
 * Where most of a command's time went (slice-033d3, Design 2). `lock` and `program`: waiting for a lock, or for a program it ran, as git. What's left of its time is dalbo's
 * own, and is `at-work` where the processor time covers half of it or more, and `kept-waiting` where it doesn't: for the disk, the network, or a turn on the processor.
 */
export const mostlySchema = z.enum(["at-work", "lock", "program", "kept-waiting"]);
export type Mostly = Inferred<typeof mostlySchema>;
/**
 * What the command had of the computer, beside `tookMs`. **`processorMs` is its own,** of a process that runs several one after another, as `cmd` does: what the process had had as it
 * began is taken off. Every thread's is in it, so it can be more than the time taken; **a program's isn't,** and `inProgramsMs` is the time at least one was going. The two others are the whole process's.
 * **A block's counts what its lines waited for and ran too,** since its time has theirs in it: each line's `waits`, `holds` and `outside` are in that line's own report, and not in the block's.
 */
export const workedSchema = z.strictObject({
  mostly: mostlySchema,
  processorMs: durationMsSchema,
  inProgramsMs: durationMsSchema,
  mostMemoryMb: counted("the most memory a process has held, in MB", z.int().nonnegative()),
  waitsForMemory: counted(
    "times a process waited for memory to be read from disk, its own code's among them",
    z.int().nonnegative(),
  ),
});
export type Worked = Inferred<typeof workedSchema>;

/**
 * A report: `trouble/<when>-<process>.json` in dalbo's own folder for this repo, beside the store and never in it, since the store may be what's stuck. **None of the command's words are
 * in it,** nor any message's text: its name alone. `outside` are its steps in no hold. Written once no lock is held, but by a timer.
 *
 * `at` is when what's in the file was written. `firstToldAt` is when a timer first told it, null where none did; the file is named by the first of the two, and that's what `--since` goes by.
 * `outsideInNoStepMs` is the command's own time in no step and no hold: all of it less its holds, its waits for locks and its steps, by when each began and ended.
 */
export const reportSchema = z.strictObject({
  at: timestampSchema,
  firstToldAt: timestampSchema.nullable(),
  process: pidSchema,
  clanker: agentSchema.nullable(),
  command: commandNameSchema,
  dalbo: dalboVersionSchema,
  ended: z.boolean(),
  troubles: z.array(troubleSchema).min(1),
  tookMs: durationMsSchema,
  waits: z.array(waitSeenSchema),
  holds: z.array(holdSchema),
  outside: z.array(stepSchema),
  outsideInNoStepMs: durationMsSchema,
  computer: computerSchema,
  /** Whether it was at work or waiting. Left out by an older dalbo alone. */
  worked: workedSchema.optional(),
  /** What its catalog entry allows it, beside what it took. Left out by an older dalbo alone. */
  allowed: longestSchema.optional(),
  /** `InWords`, for whoever opens the file. Left out by an older dalbo alone. */
  inWords: shownWordsSchema.optional(),
});
export type Report = Inferred<typeof reportSchema>;

/** A report older than this is removed as one more is written. */
export const KEPT_FOR_DAYS = 14;
/** At this many of one day, by the date in the file's name, no more are written that day, and the line says so. So the first of a bad hour are kept, one who finds this many knows there were more, and the next day starts afresh (cl-ops1/1000). 2,800 in all, some 3 KB each. */
export const REPORTS_A_DAY = 200;
/** With a test's store there's no report and no line, unless this gives every limit, in ms: tests hold stderr to be empty, and on a busy computer a right command goes over. */
export const TEST_LIMIT_NAMED_BY = "TEST_DALBO_TROUBLE_MS";

/**
 * What came of keeping a report (cl-rv1/830, 834; cl-albo1, 2026-12-28): its file; or none, and which of the two it was, since the line says so:
 * "not kept, 200 today already", or "not kept: " and why.
 */
export type Kept =
  | { readonly is: "kept"; readonly file: FilePath }
  | { readonly is: "day-full" }
  | { readonly is: "not-written"; readonly why: Inferred<typeof shownWordsSchema> };

/** What each report says on stderr, always begun `dalbo: trouble:`, once, whatever its troubles: what's wrong in a few words, and the file. **For a store's fault those words are its stores' names and its `message`; where it's for its time, `held-too-long` or `too-slow`, they end with whether it was at work or waiting.** What the command prints, and how it ends, are as they'd have been. */
export type ReportLine = (report: Report, kept: Kept) => Inferred<typeof shownWordsSchema>;
/**
 * The report in a sentence or two, dalbo's own words: what it took and what it's allowed, each lock's hold and what that's allowed, and **"it hadn't ended when this was written"** where that's so. For a store's fault, where it
 * was, and "nothing was kept", "kept in sqlite and evolu, and not in jsonl-fs", or "jsonl-fs may have it".
 */
export type InWords = (report: Omit<Report, "inWords">) => Inferred<typeof shownWordsSchema>;
/** The timer's: how long till it's worth looking again, by what it's had of its own; null once it's past, and for a command with no longest time. */
export type LooksAgainIn = (longest: Longest, ownSoFar: DurationMs) => DurationMs | null;

/**
 * `dalbo usage --trouble`: one row a trouble and command, over the files since a time. No store is opened. `longestMs` is, for each report, the trouble's own `ms` where it has one; for `lock-refused`, that lock's longest `waitedMs`;
 * for any other, `tookMs`. **`worst` is the file it came from.** `heldMost` and `heldMostBy` are the clanker and the command seen holding in most of them, each by itself: who ran a lot, and what to make faster; the first by name where two are level. The same trouble twice in one report is one, by its longest. The rows with the most reports come first, then the longest (cl-vk7/699).
 */
export const troubleRowSchema = z.strictObject({
  trouble: shownWordsSchema,
  command: commandNameSchema,
  reports: counted("reports of a trouble", z.int().positive()),
  longestMs: durationMsSchema,
  heldMost: agentSchema.nullable(),
  heldMostBy: commandNameSchema.nullable(),
  worst: shownWordsSchema,
});
export type TroubleRow = Inferred<typeof troubleRowSchema>;
/** `notRead`: the files that couldn't be, half written or a newer dalbo's. They're passed over and counted, and never a failure (cl-vk7/686). */
export const troubleAddedUpSchema = z.strictObject({
  rows: z.array(troubleRowSchema),
  notRead: counted("reports that couldn't be read", z.int().nonnegative()),
});
export type TroubleAddedUp = Inferred<typeof troubleAddedUpSchema>;
/** Each file with its report, null where it couldn't be read. */
export type AddedUp = (reports: ReadonlyMap<FilePath, Report | null>) => TroubleAddedUp;

// ---- What each half of the build calls these by, by cl-rv1, 2026-12-28

/** A moment by the command's own clock, which only goes forward: ms, and parts of one. */
export const momentSchema = counted("a moment by a command's clock, in ms", z.number());
export type Moment = Inferred<typeof momentSchema>;

/** From one moment to another. */
export interface Stretch {
  readonly from: Moment;
  readonly to: Moment;
}

/** A step, each time it was done: what it was and its kind (slice-031i), the step it was done in, and how much it went through. One still going has `ended` false, and `to` is the moment it was looked at; a hold the same. */
export interface StepDone extends Stretch, Pick<Step, "step" | "inside" | "ended" | "through"> {
  readonly kind: StepKind;
}

/** A hold as it's timed: its lock, when it began for people and by the clock, and what was waited in it. */
export interface HoldDone
  extends Stretch, Pick<Hold, "lock" | "since" | "ended" | "waitedInsideMs"> {}

/** A hold with its steps added up: `holdOf`. A step that began before it or ended after counts here only for its time in it, and in `steps` whole. */
export type HoldOf = (hold: HoldDone, steps: readonly StepDone[]) => Hold;

/**
 * The reports in a folder, `trouble/`, on Node: `nodeReports`. **Neither ever throws:** a report that can't be written changes nothing. All that's there, those of killed commands too, is `ReportsThere`'s, in `killed.contract.ts` (slice-062g).
 *
 * - `keep` writes one, in a file of its own, then its `diskWriteMs` by a rename; takes away those over 14 days; and says what came of it.
 * - `again` writes the same file over, whole, as the command its timer told of ends.
 */
export interface TroubleReports {
  readonly keep: (report: Report) => Promise<Kept>;
  readonly again: (file: FilePath, report: Report) => Promise<void>;
}
export type ReportsIn = (folder: FilePath) => TroubleReports;
