import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { poolWorkspaceSchema, workersSchema } from "./machine.contract.ts";

/**
 * slice-031h2: the one record of what's running on this computer, its tables and the JSON view of them. By cl-albo1, 2026-12-24. In
 * `packages/shared-dalbo-folder/src/`. Nothing else says what's running, so nothing can disagree with it (devalbo, 2026-12-24: "we
 * need a single resource/data object to be system of record, even if performance isn't perfect").
 */

/**
 * In `~/.dalbo/machine/`. **The same name for good:** every dalbo on this computer, whatever its version, uses this one file through
 * this package (devalbo, 2026-12-24: "the expectation is that all versions of dalbo on a system are accessing DB via this API"). A
 * second file would be a second limit.
 */
export const SHARED_RECORD = "shared.sqlite";
/**
 * Beside it, one empty file for each run and each suite, `<its id>.<its process>`, held locked by it from before its first change: the
 * system lets go when the process ends, however it ends. The file's own time is its keepalive. It's a sign of life, and says nothing else.
 * **Only SQLite ever opens one:** where its holder opens and closes it with `node:fs`, the system drops the lock.
 */
export const RUNNING_FOLDER = "running";

/** One for each run and each suite, made new each time and never used again, so nothing can be taken for it. */
export const checkRunIdSchema = defaultBranded("CheckRunId", z.uuid()).schema();
export type CheckRunId = Inferred<typeof checkRunIdSchema>;
export const suiteIdSchema = defaultBranded("SuiteId", z.uuid()).schema();
export type SuiteId = Inferred<typeof suiteIdSchema>;
export type LivingId = CheckRunId | SuiteId;

const pidSchema = counted("a process", z.number().int().positive());
/** Every time in the record is a date a person can read in `sqlite3`, in UTC, to the millisecond. */
export const momentSchema = defaultBranded("Moment", z.iso.datetime({ precision: 3 })).schema();
export type Moment = Inferred<typeof momentSchema>;
/** As SQLite keeps it. */
// distinct set: yes or no in a row, and not how a command ends
const yesOrNoSchema = z.union([z.literal(0), z.literal(1)]);
/** Short words in the record are never a closed set: a newer dalbo may have one more, which an older one has to read. */
const SHORT_WORD = z.string().regex(/^[a-z0-9][a-z0-9:._-]*$/u);

/**
 * A row a check run: everything one command started, as one `pnpm check` with its many suites (devalbo, 2026-12-24: "database schema
 * needs to be organized to be able to see what workers are doing and who has them for what purpose/group of checks"). A suite
 * started by itself is a run of one. Null is what nobody said, and is shown so.
 */
export const checkRunSchema = z.strictObject({
  id: checkRunIdSchema,
  /** Who started it: `DALBO_CLANKER`, as `cl-ops1`. */
  who: defaultBranded("WhoRuns", SHORT_WORD).schema().nullable(),
  /** What was typed: `check`, `check:all`, `quick`, `daily`, `stress`; `vitest` for a suite by itself. */
  command: defaultBranded("CheckCommand", SHORT_WORD).schema(),
  /** What it's for, as whoever started it said: "the candidate of slice-043". */
  purpose: defaultBranded("CheckPurpose", z.string().regex(/^[^\n]{1,120}$/u))
    .schema()
    .nullable(),
  workspace: poolWorkspaceSchema,
  /** The worktree's folder, whole, and the branch it was on. */
  folder: defaultBranded("CheckedFolder", z.string().min(1)).schema(),
  branch: defaultBranded("CheckedBranch", z.string().min(1)).schema().nullable(),
  /** What it checks: the commit, and 1 where something wasn't committed. Null where nobody asked git, as for a suite by itself. */
  commit: defaultBranded("CheckRunCommit", z.string().regex(/^[0-9a-f]{40}$/u))
    .schema()
    .nullable(),
  uncommitted: yesOrNoSchema.nullable(),
  /** The newest format its dalbo knows: with `folder`, which worktrees are behind. */
  format: counted("a format of the record", z.number().int().positive()),
  /** For people to read, and to stop it by. Nothing is decided from it. */
  pid: pidSchema,
  since: momentSchema,
  /** Null while it runs. The row stays after, as history. */
  endedAt: momentSchema.nullable(),
  /** What its command ended with: null while it runs, or where it went without a word. */
  exitCode: counted("an exit code", z.number().int().min(0).max(255)).nullable(),
});
export type CheckRun = Inferred<typeof checkRunSchema>;

const partsSchema = counted("parts of a suite", z.number().int().nonnegative());

/** A row a suite, from when it first asks: one with no workers yet is waiting, holds nothing, and is in the queue by `asked`. */
export const suiteSchema = z.strictObject({
  id: suiteIdSchema,
  /** Its run's row, which stays till its last suite is gone. */
  run: checkRunIdSchema,
  package: defaultBranded("SuitePackage", SHORT_WORD).schema(),
  /** The kind of test: `unit`, `scenarios`. */
  tests: defaultBranded("SuiteTests", SHORT_WORD).schema(),
  most: workersSchema,
  least: workersSchema,
  /** 1 where a person typed the number, so it's that many or none; and 1 for a run a person has open, to watch files or to step through a test, which ends when they say. */
  typed: yesOrNoSchema,
  watching: yesOrNoSchema,
  /** The most its workspace lets all its suites have, where the repo's own file says: others in the queue have to know. */
  workspaceMost: workersSchema.nullable(),
  /** Its place in the queue: the number of the record's change that put it there, so no two are the same. */
  asked: counted("a change of the record", z.number().int().positive()),
  /** How long its tests usually take, added up: null where it isn't known. What counts as heavy is a setting, so it isn't kept (slice-031h1). */
  usualSeconds: counted("seconds", z.number().int().nonnegative()).nullable(),
  pid: pidSchema,
  askedAt: momentSchema,
  /** When it was given its workers, and how many: null while it waits. */
  startedAt: momentSchema.nullable(),
  had: workersSchema.nullable(),
  /** Its progress, measured: how many parts are done, of how many it knows of, a part being a test or a counted piece of a long one. */
  done: partsSchema,
  of: partsSchema,
  /** When a part was last done. */
  progressAt: momentSchema.nullable(),
  /** Null till it ends. How: `finished`, `gone` where its process went without a word, `abandoned`, `refused` where it could never have had its least. The row stays, as history. */
  endedAt: momentSchema.nullable(),
  ended: defaultBranded("SuiteEnded", SHORT_WORD).schema().nullable(),
});
export type Suite = Inferred<typeof suiteSchema>;

/** A row a worker that's taken. Its number is the table's key, so the database itself refuses to give one out twice. */
export const takenWorkerSchema = z.strictObject({
  worker: counted("a worker, from 1", z.number().int().positive()),
  /** Its suite's row. A worker whose suite isn't there, or has ended, is abandoned: the next change frees it (devalbo, 2026-12-24). */
  suite: suiteIdSchema,
  /** The test file it's on, from the package's folder, and since when; null between files. Told at most once a second, so up to that old. */
  doing: defaultBranded("TestFileRun", z.string().min(1)).schema().nullable(),
  doingSince: momentSchema.nullable(),
});
export type TakenWorker = Inferred<typeof takenWorkerSchema>;

/**
 * What this package's version of the database is called. It goes up when a table or a column is added. What a format has is never
 * renamed, removed or given another meaning, a later one never writes a value there that an earlier one's schema refuses, and what's added is nullable, so an older dalbo goes on reading and writing its own part.
 */
export const RECORD_FORMAT = 1;
const formatSchema = counted("a format of the record", z.number().int().positive());
/** One row. A dalbo that knows only formats under `oldestAllowed` is refused, saying which folder's dalbo to update: it never goes round. */
export const recordFormatSchema = z.strictObject({
  format: formatSchema,
  oldestAllowed: formatSchema,
});
export type RecordFormat = Inferred<typeof recordFormatSchema>;

/** What's running, as it's asked for: each run, its suites, and each suite's workers. */
export interface SuiteAndWorkers {
  readonly suite: Suite;
  readonly workers: readonly TakenWorker[];
}
export interface RunAndSuites {
  readonly run: CheckRun;
  readonly suites: readonly SuiteAndWorkers[];
}

/**
 * A row each thing that happened, never changed after: `made`, the first, as the record is made; `asked`, `started`, `ended`, `run-started`, `run-ended`. The last row is the
 * record's last change, its number and time (devalbo, 2026-12-24: "maybe it holds DB timestamp in it"). Read in order, they show
 * whether the limit was ever passed and whether each had its turn. What's only seen, its progress and `doing`, isn't one.
 */
export const recordChangeSchema = z.strictObject({
  number: counted("the record's changes so far", z.number().int().nonnegative()),
  at: momentSchema,
});
export type RecordChange = Inferred<typeof recordChangeSchema>;
const usedSchema = counted("workers in use", z.number().int().nonnegative());
export const changeSchema = recordChangeSchema.extend({
  what: defaultBranded("RecordChanged", SHORT_WORD).schema(),
  /** Null for `made` alone. */
  run: checkRunIdSchema.nullable(),
  suite: suiteIdSchema.nullable(),
  /** In use on the whole computer once it had happened, and the limit then. */
  used: usedSchema,
  limit: workersSchema,
});

/**
 * The database's tables, by name: what a row of each is (devalbo, 2026-12-24: "we need zod schemas for DB structure parts and for
 * JSON rendering"). A row is parsed as it's written and as it's read, and one that's wrong throws, naming the file and the table.
 * The columns each table really has are held to these by a test. `record_format` has one row, always. Columns are
 * asked for by name, so one a newer dalbo added isn't met.
 */
export const SHARED_TABLES = {
  check_runs: checkRunSchema,
  suites: suiteSchema,
  workers: takenWorkerSchema,
  record_format: recordFormatSchema,
  changes: changeSchema,
};
/** The three joined, a row a worker and a row a waiting suite, for one line of SQL in a terminal. Never written to. */
export const WHO_HAS_WHAT = "who_has_what";

/**
 * The record as JSON, for people to open (devalbo, 2026-12-24: "record would be DB file, JSON version should be viewable, with
 * knowledge it might be out of sync"). Its parts are the tables' own schemas, and it's parsed as it's written. Nothing in dalbo is decided from it.
 */
export const SHARED_VIEW = "shared.view.json";
export const sharedViewSchema = z.strictObject({
  note: z.literal(
    "A view of shared.sqlite, which is the record. Everything here, each suite's progress too, is as of recordChange: for what's so now, read the record.",
  ),
  /** The record's, as it was when this was made: the view is up to date while the record says the same. */
  recordChange: recordChangeSchema,
  recordFormat: SHARED_TABLES.record_format,
  /** What hasn't ended, alone. */
  runs: z.array(SHARED_TABLES.check_runs),
  suites: z.array(SHARED_TABLES.suites),
  workers: z.array(SHARED_TABLES.workers),
});

/**
 * The view beside the record (devalbo, 2026-12-24: "make it possible to query DB easily for its last-change time for comparison
 * between file and DB syncing"). `view` is null where there's no view, or one that can't be read.
 */
export const viewBesideRecordSchema = z.strictObject({
  record: recordChangeSchema,
  view: recordChangeSchema.nullable(),
  /** The same change in both. */
  inSync: z.boolean(),
});
export type ViewBesideRecord = Inferred<typeof viewBesideRecordSchema>;
