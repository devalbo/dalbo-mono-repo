import { counted, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import { poolWorkspaceSchema, workersSchema } from "./machine.contract.ts";
import type { MachineSettings } from "./machine.contract.ts";
import { checkRunIdSchema, checkRunSchema, suiteSchema } from "./sharedRecord.contract.ts";
import type {
  CheckRun,
  CheckRunId,
  LivingId,
  Moment,
  RecordChange,
  RunAndSuites,
  Suite,
  SuiteId,
  TakenWorker,
  ViewBesideRecord,
} from "./sharedRecord.contract.ts";

/**
 * slice-031h2: the one package for `~/.dalbo`, what this computer's projects share, and its one interface. By cl-albo1, 2026-12-24.
 * In `packages/shared-dalbo-folder/src/`. The record is in `sharedRecord.contract.ts`; the shapes imported from the preset move here.
 */

type Workers = Inferred<typeof workersSchema>;
const waitSchema = counted("milliseconds", z.number().int().nonnegative());
export type Wait = Inferred<typeof waitSchema>;

/**
 * What a command says as it starts, before any suite. The rest of its row the package works out. The workspace is from the repo's own file,
 * which the command reads as a suite does: this package reads no repo's files (cl-rv1/647#3).
 */
export const checkRunStartingSchema = checkRunSchema.pick({
  command: true,
  purpose: true,
  workspace: true,
});
export type CheckRunStarting = Inferred<typeof checkRunStartingSchema>;
/** How a run's id reaches its suites: in their environment, which moon passes on. */
export const CHECK_RUN_VARIABLE = "DALBO_CHECK_RUN";
/** What a run is for, said by who starts it: `DALBO_CHECK_FOR="the candidate of slice-043" pnpm check:all`. */
export const CHECK_PURPOSE_VARIABLE = "DALBO_CHECK_FOR";

/** What a suite says of itself. How many it could use and how long it may wait are its own to know: this package knows no Vitest. */
export const suiteStartingSchema = z.strictObject({
  package: suiteSchema.shape.package,
  tests: suiteSchema.shape.tests,
  /** The run it's in, from `CHECK_RUN_VARIABLE`; with none, or one that has ended, it's a run of its own. */
  run: checkRunIdSchema.nullable(),
  /** The workspace it's in, and the most of its workers at once, from the repo's own file, which the asker reads. */
  workspace: poolWorkspaceSchema,
  workspaceMost: suiteSchema.shape.workspaceMost,
  typed: suiteSchema.shape.typed,
  watching: suiteSchema.shape.watching,
  usualSeconds: suiteSchema.shape.usualSeconds,
  /** The most it can use. */
  most: workersSchema,
  /** The fewest it starts with, waited for however long: one at least, since a suite with none would run over the limit. */
  least: workersSchema,
  /** How long it waits for its most before it takes its least or more: till then its most is given to `WorkersFor` as its least. */
  patienceMs: waitSchema,
});
export type SuiteStarting = Inferred<typeof suiteStartingSchema>;

/** Where a suite has got to: the parts done, of those it knows of, and the test files it's on. Which worker each is, is decided inside. */
export interface SuiteProgress extends Pick<Suite, "done" | "of"> {
  readonly files: readonly NonNullable<TakenWorker["doing"]>[];
}

/** A long wait, said each minute: how many it waits for, and who has them. */
export type SaidWhileWaiting = (waitsFor: Workers, running: readonly RunAndSuites[]) => ShownWords;

/**
 * The one interface to `~/.dalbo`, for what's done there and what's asked of it. Taking workers and giving them back are both inside
 * it: a suite says it's starting and is told how many it has, and there's nothing for it to give back (devalbo, 2026-12-24:
 * "claiming/releasing the slot should be baked INTO the access implementation").
 */
export interface SharedDalboFolder {
  /** Said once, by the command that starts the suites. Its row stays till it and its last suite have ended. */
  readonly checkRunStarting: (run: CheckRunStarting) => CheckRunId;
  /** Said once, as the command ends. The run's suites that were ended as abandoned are given back, for it to say: they aren't failed tests. */
  readonly checkRunEnding: (exitCode: NonNullable<CheckRun["exitCode"]>) => readonly TidiedSuite[];
  /**
   * How many workers this process's suite has, waited for in turn. They're its own until the process ends. Asked again, the same
   * answer: it and the lock are kept on the process (`globalThis`), since Vitest loads this module afresh for each project's config.
   * One that could never have its least is refused, as it asks or on any look after, naming both numbers and any run left open that holds the rest. A folder that can't be used throws, naming it.
   */
  readonly suiteStarting: (suite: SuiteStarting) => Workers;
  /**
   * This process's suite has done a part more: a test, or a counted piece of a long one. Said as a round of tests starts too, `done` as it
   * was, so a round whose first test hangs is found (cl-rv1/603#1). **This is its keepalive while it tests, and there's
   * no other,** so one that hangs with its loop still turning is found too. The record's part of it is only for looking at: where the
   * record is busy it's dropped, never waited for and never thrown.
   */
  readonly progressed: (now: SuiteProgress) => void;
  /**
   * A run a person has open is waiting for them: a watching one between rounds, one being stepped through all the time. Till the next
   * `progressed`, a timer keeps it alive, every `KEEPALIVE_SECONDS`, and no progress is looked for. For any other suite it's a throw.
   */
  readonly waitsForPerson: () => void;
  /**
   * The bookkeeping, for whoever can't get what they need (devalbo, 2026-12-24): ends what's abandoned, frees its workers, and says
   * what it did, nothing where there was nothing. A suite that waits does this same thing as it waits; a clanker can run it by itself,
   * as `pnpm workers:tidy`. It watches keepalives for as long as `LOOKS_TILL_ABANDONED` takes, and what's gone goes at once.
   */
  readonly tidyAbandoned: () => readonly TidiedSuite[];
  /** What's running and waiting on this computer now, in every project: who, for what, and what each worker is on. */
  readonly runningChecks: () => readonly RunAndSuites[];
  /** A run's suites that have ended, first to last: how long each waited for its workers, asked by the run's own command (slice-003a4). */
  readonly suitesEndedOf: (run: CheckRunId) => readonly Suite[];
  /** The record's last change: its number and time. It reads one row, and waits for nobody. */
  readonly lastChange: () => RecordChange;
  /** Whether the JSON view shows the record's last change. The one thing that reads the view, and it decides nothing. */
  readonly viewBesideRecord: () => ViewBesideRecord;
  /** The most that all of them may have at once. */
  readonly workersInAll: () => Workers;
}

/** One suite tidied away: whose it was, how it ended, and the workers that are free again. */
export interface TidiedSuite {
  readonly run: Pick<CheckRun, "who" | "command" | "purpose">;
  readonly suite: Suite;
  readonly freed: readonly TakenWorker["worker"][];
}

/**
 * What one change does to the record: rows named, never the whole. A row that's there is updated by the columns this format has, never
 * replaced, or a newer format's columns would go with it. In this order: the run and the suite, then what ended, whose workers are free, then the workers taken. What happened is added to `changes` with it.
 */
export interface RecordChanges {
  /** Marked ended, with how. A suite's workers are free with it. */
  readonly ended: readonly {
    readonly id: LivingId;
    readonly how: NonNullable<Suite["ended"]>;
    /** A run's own, where its command said. */
    readonly exitCode: CheckRun["exitCode"];
  }[];
  /** This process's own suite, and how far it has got. */
  readonly progress?: Pick<Suite, "id" | "done" | "of" | "progressAt">;
  readonly run?: CheckRun;
  readonly suite?: Suite;
  /** A suite that waits needs fewer than it did: its row's `least`, which those behind keep for it. Not a thing that happened, so no row in `changes` (slice-031h4). */
  readonly needs?: Pick<Suite, "id" | "least">;
  /** Taken now, for a suite that waited. */
  readonly workers?: readonly TakenWorker[];
  /** What this suite's own workers are on. */
  readonly doing?: readonly Pick<TakenWorker, "worker" | "doing" | "doingSince">[];
}

/** What a change is worked out from. */
export interface RecordNow {
  readonly running: readonly RunAndSuites[];
  readonly change: RecordChange["number"];
}
/** Everything the package needs from outside itself, given to it: Node's, and one in memory. One set of cases is run on both. */
export interface SharedFolderNeeds {
  readonly record: {
    /** What's running and waiting, read. It waits for nobody, and nobody can stop it, one stopped inside a change among them. */
    readonly running: () => readonly RunAndSuites[];
    /**
     * A run's suites that have ended, as history has them, each with how. Whoever ends one that's abandoned is another process, so this is
     * how its run's command finds out, and says it (Design 7; cl-rv1/654#1).
     */
    readonly endedOf: (run: CheckRunId) => readonly Suite[];
    /**
     * `work` on what's running and waiting, alone: nobody else changes them till it's done. **Tried once,** and `busy` where another has
     * it. The waiting is the package's own, one loop for a change and for workers both: each look keeps this process alive, looks for
     * what's abandoned, and pauses. A test file that can't be told of at once is dropped. Where `work` throws, or the process dies, nothing is written.
     */
    readonly atOnce: <Answer>(
      work: (now: RecordNow) => { readonly changes: RecordChanges; readonly answer: Answer },
    ) => { readonly is: "done"; readonly answer: Answer } | { readonly is: "busy" };
  };
  readonly lastChange: () => RecordChange;
  /** The change the view says it shows. */
  readonly viewShows: () => RecordChange | null;
  /** The view, written whole after a change, once the record is let go of. One that can't be written is said, and stops nothing. */
  readonly view: (running: readonly RunAndSuites[], recordChange: RecordChange) => void;
  readonly life: {
    /**
     * This process's file, made and locked before its first change, and held till the process ends. Whoever looks whether a file is held
     * has its lock for that moment, so one that's refused is tried again till it's had (cl-rv1/597#1). A suite started by itself is a run
     * too, and this one file, by the suite's id, is both's: its run is there for as long as it is (cl-rp1/590#1).
     */
    readonly hold: (id: LivingId) => void;
    /** Its keepalive: the file's time set to now, by its path and never by opening it, so it needs no turn at the record. */
    readonly keep: (id: LivingId) => void;
    /** Every file that's held, whether or not the record has a row for it. */
    readonly living: () => readonly Living[];
    /** Files that nobody holds and whose process isn't there are taken away. */
    readonly clearDead: () => void;
    /**
     * Ends one that's abandoned, by SIGKILL, and returns once its file isn't held. One that's stopped doesn't act on a gentler one. It holds
     * its file still, so the process named there is it and no other.
     */
    readonly end: (living: Living) => void;
  };
  readonly settings: () => MachineSettings;
  readonly cores: () => Workers;
  readonly newId: { readonly run: () => CheckRunId; readonly suite: () => SuiteId };
  /** Who, which folder and which branch: read once, as a run starts. */
  readonly from: () => Pick<CheckRun, "who" | "folder" | "branch" | "commit" | "uncommitted">;
  readonly pid: () => CheckRun["pid"];
  readonly now: () => Moment;
  readonly pause: (wait: Wait) => void;
  /**
   * Called each second while this process's loop turns, and never the reason it stays open: the looks of a suite at itself, the keepalives of
   * one that isn't waiting, and the view as the second ends (cl-rv1/643). What it throws ends the process, failed.
   */
  readonly eachSecond: (tick: () => void) => void;
  /**
   * Called once as this process ends by itself, and it can wait for nothing: the record is tried once. **Where it's busy, or a signal ended
   * the process, nothing is said here:** the next change by anyone marks it `gone`, its workers free either way. So `gone` is a process
   * that isn't there and didn't say how it ended, one that finished among them at times. No signal is handled: a handler would stop the
   * signal from ending the process (cl-vk7/519).
   */
  readonly asItEnds: (work: () => void) => void;
  readonly say: { readonly line: (line: ShownWords) => void; readonly waiting: SaidWhileWaiting };
}
export type OpenSharedDalboFolder = (needs: SharedFolderNeeds) => SharedDalboFolder;

/**
 * The computer's limit with no settings file: this share of its cores, rounded down, one at the least. **It never changes,** as the
 * record's name doesn't: each dalbo has it in its own code, so another number would be another limit. A setting a dalbo doesn't know
 * is said and passed over, never refused, or the first one added would stop every older dalbo's tests.
 */
export const CORES_PERCENT_UNSET = 95;

/** One that's there: a run's command or a suite. */
export interface Living {
  readonly id: LivingId;
  readonly pid: CheckRun["pid"];
  readonly keptAt: Moment;
}

/** How often a run's command keeps itself alive, and a suite at the least while it waits. One that's testing does by its progress alone. */
export const KEEPALIVE_SECONDS = 10;
/**
 * One whose keepalive hasn't changed over this many looks, two minutes, a second apart, by one that's waiting, is abandoned, and so is a suite
 * whose run's command has gone (devalbo, 2026-12-24: "if a suite/clanker running a suite doesn't do a keepalive, that suite and its
 * workers can be considered abandoned"). It's found and ended by reading alone, so one stopped inside a change is too, its first change
 * among them; and its workers are free only once it has gone. Looks are counted, and no clock is compared: a computer that sleeps stops
 * the looks too. **A suite holds itself to it too,** whoever waits: with no part done in so many
 * ticks of its own, a second apart and counted as looks are, it fails, naming the tests it was on, to be broken into smaller parts (devalbo, 2026-12-24: "2 minutes is the upper bound for no
 * progress report (on a loaded system)"). **Both numbers are format 1's for good:** a dalbo that kept itself alive less often would be ended by an older one.
 */
export const LOOKS_TILL_ABANDONED = 120;
/** What one that waits remembers of another: its keepalive as last seen, and for how many looks it's been the same. */
export interface LookedAt {
  readonly id: LivingId;
  readonly keptAt: Moment;
  readonly looks: Wait;
}
export type AbandonedNow = (
  before: readonly LookedAt[],
  living: readonly Living[],
  running: readonly RunAndSuites[],
) => { readonly abandoned: readonly Living[]; readonly lookedAt: readonly LookedAt[] };

/** The computer's limit, and the workspace of the suite that's asking. */
export interface WorkerLimits {
  readonly inAll: Workers;
  readonly workspace: CheckRun["workspace"];
}
/** Who has workers now, and who's waiting that asked before the suite that's asking, first to last. */
export interface BeforeIt {
  readonly running: readonly RunAndSuites[];
  readonly queue: readonly Suite[];
}
/**
 * The whole decision, with nothing outside it: format 1's rule for good, the same in every dalbo.
 *
 * - **Its room** is the most it could ever have while the runs left open to watch files stay open: the limit less their workers, by the
 *   computer's and by its workspace's. With none, or fewer than were typed, it's `never`. Its least is never more than its room.
 * - **In turn:** `queue` is every suite waiting that asked before it, and it starts only where what's free still covers the least of all of
 *   them once it has its own. So it takes no more than leaves that: 6 free, a least of 4 ahead, and one that could use 13 has 2
 *   (cl-rp1/606#1). Two aren't counted: one that's `never`, and one of another workspace held back by that workspace's own limit.
 * - The workers all have, summed, are never over either limit, for any suite.
 */
export type WorkersFor = (
  suite: Pick<Suite, "most" | "least" | "typed" | "watching" | "workspaceMost">,
  before: BeforeIt,
  limits: WorkerLimits,
) => readonly TakenWorker["worker"][] | "wait" | "never";
