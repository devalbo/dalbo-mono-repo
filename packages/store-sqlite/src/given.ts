import type { SqliteConnection } from "./sqliteFile.ts";
import type { LockTiming, LockWait, LockWaitMs, FactSchemas, Agent } from "dalbo-facts";
import type { ListRead } from "#src/keeping/listRead.ts";
import type { OpenableSqlite } from "./openableSqlite.ts";
import type { SqliteFile, SqliteSchema, SqliteStore } from "./sqliteStore.ts";

/** The SQLite store's part of slice-033 and 033a's contracts: how its file is opened, held and made. */

/** How a SQLite file is opened: its wait always said, there from the first statement on. */
export interface SqliteOpening {
  readonly waitMs: LockWaitMs;
  readonly readOnly: boolean;
}

/** What a store's file is waited for with: for how long, and what times it. */
export interface SqliteWaiting {
  readonly lockWait: LockWait;
  readonly timing: LockTiming;
}

/** `openedSqlite`, in `sqliteFile.ts`, the only file in `src/` that makes a `DatabaseSync`; closed by `using`. */
export type OpenedSqlite = (file: OpenableSqlite, how: SqliteOpening) => SqliteConnection;

/** `isBusy`: SQLite's busy, the result code's low byte 5, so 261 too. The one function that tells it. */
export type IsBusy = (thrown: unknown) => boolean;

/** slice-033's, each given a `LockTiming`: in place of the clock where it had one, last where it had none. */
export type OpenSqliteStoreTimed = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  author: Agent | null,
  lockWait: LockWait,
  timing: LockTiming,
) => Omit<SqliteStore<S>, "close"> & AsyncDisposable;
export type MakeSqliteStoreTimed = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
) => void;
export type HoldingSqliteTimed = <R>(
  file: SqliteFile,
  waitMs: LockWaitMs,
  body: () => R,
  timing: LockTiming,
) => R;

/** A store's own list of migrations, read changing nothing in its folder. */
export type ReadMigrationsTimed = (
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
) => Promise<ListRead>;

/** SQLite's own error, from under drizzle's; any other as it is. All the store throws or rejects with goes through it (slice-031b). */
export type SqliteReason = (thrown: unknown) => unknown;
