import {
  type CommandName,
  type HeldLock,
  type HolderNaming,
  type LockTimes,
  type LockTiming,
  type FilePath,
  type LockHold,
  type DurationMs,
  measureNameSchema,
  type MeasureValue,
  measureValueSchema,
  measureUnitSchema,
  type LockWait,
  type OldRow,
  type DalboFacts,
  type FactOf,
  type StoredOf,
  agentSchema,
  type Agent,
  heldStoreSchema,
  type StoreFolder,
} from "dalbo-facts";
import { z } from "zod";
import type { Inferred } from "dalbo-brands";
import type { Context } from "../../adapters/ports.ts";
import type { CommandResult } from "../../commands/result.ts";
import type { ReadArgs } from "../../commands/storeAccess.ts";
import type { ListRead } from "../../facts/layout/migrations.ts";
import type { OldRows } from "../../facts/migrating/classify.ts";
import type { SqliteFile } from "dalbo-store-sqlite";
import type { FactsGiven } from "../../facts/storeHolding.contract.ts";
import type { Counted, RanStored, UsageAsked } from "./usage.ts";

/**
 * slice-033a's contract as code: types and schemas, so it typechecks and runs nothing. What each does, the refusals and
 * the cases are in `contract.md`. Changed only through the slice's owner.
 */

/** What a command's locks came to: each lock's waits added up, its longest single hold, and the times it was refused. */
export const LOCK_MEASURES = {
  folder: {
    waited: "folder-lock-waited",
    longestHold: "folder-lock-longest-hold",
    refused: "folder-lock-refused",
  },
  sqlite: {
    waited: "sqlite-lock-waited",
    longestHold: "sqlite-lock-longest-hold",
    refused: "sqlite-lock-refused",
  },
  /** The JSON store's pages', apart from the store's (slice-033c, Design 13a). */
  pages: {
    waited: "pages-lock-waited",
    longestHold: "pages-lock-longest-hold",
    refused: "pages-lock-refused",
  },
} as const satisfies Record<
  HeldLock,
  Readonly<Record<"waited" | "longestHold" | "refused", z.input<typeof measureNameSchema>>>
>;

/** One of a run's numbers, three a lock, before it's a row: a time in `ms`, or refusals, a `count`. */
export const lockMeasureSchema = z.strictObject({
  measureName: measureNameSchema,
  measuredValue: measureValueSchema,
  measureUnit: measureUnitSchema.extract(["ms", "count"]),
});
export type LockMeasure = Inferred<typeof lockMeasureSchema>;

/** The times being gathered. `take` gives what's come since it was last asked, and starts again. */
export interface LockTimesGathered {
  readonly times: LockTimes;
  readonly take: () => readonly LockMeasure[];
}
export type GatheredLockTimes = () => LockTimesGathered;

/** Two told as one: the run's, and `DALBO_TIMINGS`'. */
export type BothLockTimes = (one: LockTimes, other: LockTimes) => LockTimes;

/** `factsOver` is given it, and gives it to all that takes a lock. */
export interface FactsTimed extends FactsGiven {
  readonly lockTimes: LockTimes;
  /** Who has each lock, and who this command is (slice-033d1). */
  readonly naming: HolderNaming;
}

/** slice-033's, each given a `LockTiming`: in place of the clock where it had one, last where it had none. */
export type HoldingFolderLockTimed = <R>(
  folder: StoreFolder,
  body: (hold: LockHold) => Promise<R>,
  lockWait: LockWait,
  timing: LockTiming,
) => Promise<R>;
export type ReadMigrationsTimed = (
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
) => Promise<ListRead>;
/** What reads an older store, for `facts migrate`. */
export type ReadOldSqliteTimed = (
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
) => Promise<OldRows>;
export type SqliteRowsInTimed = (
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
) => readonly OldRow[];

/** `Context` gains it: the run asks once its command has ended. */
export interface ContextLockTimes {
  readonly lockTimes: Pick<LockTimesGathered, "take">;
}

/** `Context` gains it: `run` as the command of this name, which each lock it has says; null for words that named none (slice-033d1). */
export interface ContextAsCommand {
  readonly asCommand: <R>(name: CommandName | null, run: () => Promise<R>) => Promise<R>;
}

/** A run's measures, waiting: the stores they're still to reach, null for every one. */
export const measuresWaitingSchema = z.strictObject({
  measures: z.array(lockMeasureSchema).min(1),
  missing: z.array(heldStoreSchema).nullable(),
});
export type MeasuresWaiting = Inferred<typeof measuresWaitingSchema>;

/** A line of the pending file: a run, and its measures with it. A line from before has no `locks`, read as null. */
export const pendingLineSchema = z.strictObject({
  fact: z.looseObject({ type: z.literal("commandRan") }),
  author: agentSchema,
  /** The stores the run is still to reach: null for every one, `[]` when only its measures wait. */
  missing: z.array(heldStoreSchema).nullable(),
  locks: measuresWaitingSchema.nullable().default(null),
});
export type PendingLine = Inferred<typeof pendingLineSchema>;

/** A run's measures as rows: about the run by the id it has as it's written, its `atTime` the run's. */
export type MeasuredRows = (
  run: FactOf<DalboFacts, "commandRan">,
  author: Agent,
  measures: readonly LockMeasure[],
) => Promise<readonly FactOf<DalboFacts, "measured">[]>;

/** A `measured` as a store lists it. */
export type MeasuredStored = StoredOf<DalboFacts, "measured">;

/** A line of `usage --locks`: one command, one lock. */
export interface LocksLine {
  readonly command: Counted;
  readonly lock: HeldLock;
  /** The runs that took this lock, or waited for it and were refused. */
  readonly runs: MeasureValue;
  readonly refused: MeasureValue;
  readonly medianWait: DurationMs;
  readonly longestWait: DurationMs;
  /** Null when every run was refused, so none held it. */
  readonly medianHold: DurationMs | null;
  readonly longestHold: DurationMs | null;
}

/** Pure over rows: each run once by its id, refused on the lock its `refused` measure names, its measures found by `aboutId`; a measure about no run here left out. */
export type LocksUsageOf = (
  runs: readonly RanStored[],
  measures: readonly MeasuredStored[],
  asked: UsageAsked,
) => readonly LocksLine[];

/** The store's rows and the pending file's together, as `readUsage`. */
export type ReadLocksUsage = (
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  asked: UsageAsked,
) => Promise<CommandResult<readonly LocksLine[]>>;
