import type { Running } from "./basics/processes.ts";
import type { DatabaseSync } from "node:sqlite";
import type { Message } from "@optique/core/message";
import type { Stopper } from "../adapters/facts.ts";
import type { Inferred } from "dalbo-brands";
import type { Context, Facts, StoreChoice } from "../adapters/ports.ts";
import type { FilePath } from "./basics/paths.ts";
import type { CommandResult } from "../commands/result.ts";
import type { slikNamedSchema } from "../pages/sliks.ts";
import type { AlarmClock, Clock } from "./basics/clock.ts";
import type { EvoluStoreOptions } from "./evoluStore.ts";
import type { JsonPorts } from "./json/jsonStore.ts";
import type { LockWait, LockWaitMs } from "./lockWait.ts";
import type { LockHold, LockPort } from "./json/lockHeld.ts";
import type { ListRead } from "./layout/migrations.ts";
import type { JudgedStore } from "./layout/version.ts";
import type { OpenableSqlite } from "./openableSqlite.ts";
import type { DalboFacts, FactSchemas } from "./schema.ts";
import type { Agent } from "./sliceSchema.ts";
import type { SqliteFile, SqliteSchema, SqliteStore } from "./sqliteStore.ts";
import type { FactStore } from "./store.ts";
import type { StoreFolder } from "./storeWhere.ts";

/**
 * slice-033's contract as code: the signatures and structures both halves build to, types alone, so it typechecks and
 * runs nothing. What each does, the holding table, the refusals and the cases 1 to 18 are in `contract.md`, in the
 * slice's folder on `records`. The build implements each as `export const <name>: <Type> = …`. Changed only through the
 * slice's owner, as the `.md` is.
 */

/** How a SQLite file is opened: its wait always said, there from the first statement on. */
export interface SqliteOpening {
  readonly waitMs: LockWaitMs;
  readonly readOnly: boolean;
}

/** `openedSqlite`, in `sqliteFile.ts`, the only file in `src/` that makes a `DatabaseSync`; closed by `using`. */
export type OpenedSqlite = (file: OpenableSqlite, how: SqliteOpening) => DatabaseSync;

/** `holdingSqlite`: `body` with every other writer of the file held off, for the backup's copy. */
export type HoldingSqlite = <R>(file: SqliteFile, waitMs: LockWaitMs, body: () => R) => R;

/** `isBusy`: SQLite's busy, the result code's low byte 5, so 261 too. The one function that tells it. */
export type IsBusy = (thrown: unknown) => boolean;

/** Whose lock was held past its wait: `StoreLocked`'s `held`, so its message names the right one. */
export type HeldLock = "folder" | "sqlite";

/** What `StoreLocked` says of itself, whichever lock it was. */
export interface StoreLockedOf {
  readonly folder: StoreFolder;
  readonly waitMs: LockWaitMs;
  readonly held: HeldLock;
}

/** The port's `holdingLock`: the body's result, or `StoreLocked` thrown, never "not held" (cl-vk7's). */
export type HoldingLock = <R>(
  folder: StoreFolder,
  body: (hold: LockHold) => Promise<R>,
) => Promise<R>;

/**
 * What `factsOver` is given, as one object in place of its three arguments (the reconciliation, C4): `lockWait` goes to
 * everything that waits, `running` tells a making folder whose maker is gone.
 */
export interface FactsGiven {
  readonly stopper: Stopper;
  readonly said: (words: Message) => void;
  readonly lockWait: LockWait;
  /** What every wait outside SQLite is timed by. */
  readonly clock: AlarmClock;
  readonly running: Running;
  /** An Evolu store's wait for the relay; null, its own. */
  readonly syncWaitMs: number | null;
}
export type FactsOver = (given: FactsGiven) => Facts;

/** The functions both halves call whose wait was a number, or a default: each is given a `LockWait` (C4). */
export type OpenSqliteStore = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  author: Agent | null,
  lockWait: LockWait,
) => Omit<SqliteStore<S>, "close"> & AsyncDisposable;
export type MakeSqliteStore = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  lockWait: LockWait,
) => void;
export type ReadMigrations = (
  file: SqliteFile,
  lockWait: LockWait,
  clock: Clock,
) => Promise<ListRead>;
export type HoldLock = <R>(
  port: LockPort,
  clock: Clock,
  folder: StoreFolder,
  body: (hold: LockHold) => Promise<R>,
  lockWait: LockWait,
) => Promise<R>;
/** `layout/lock.ts`'s `holdingLock`, over Node's port; the port's own, above, has its wait from `factsOver`. */
export type HoldingFolderLock = <R>(
  folder: StoreFolder,
  body: (hold: LockHold) => Promise<R>,
  lockWait: LockWait,
) => Promise<R>;

/** `openJsonStore`'s ports: it takes the folder's lock itself, so it's given the wait. */
export interface JsonPortsGiven extends JsonPorts {
  readonly lockWait: LockWait;
}

/** `openEvoluStore`'s options: `running` and `clock` as in `FactsGiven`. */
export interface EvoluStoreGiven extends EvoluStoreOptions {
  readonly clock: AlarmClock;
  readonly running: Running;
}

/** `bodyError`: the body's error from a `SuppressedError`, any other as it is; used wherever a refusal is told by class. */
export type BodyError = (thrown: unknown) => unknown;

/** A store closed by `await using`: `close` goes, the rest is as it is. */
export type DisposableStore<S extends FactSchemas<S>> = Omit<FactStore<S>, "close"> &
  AsyncDisposable;

/** The other authors' databases, looked for at each list; given to `everyEvoluStore` in place of `others`. */
export interface OtherAuthors {
  /** Each author, but the runner, whose database is in the folder now. */
  readonly now: () => Promise<readonly Agent[]>;
  /** That author's database, opened to read: asked once an author, again only if it failed to open. */
  readonly opened: (author: Agent) => Promise<DisposableStore<DalboFacts>>;
}

/**
 * `Facts` gains `openEvolu`, beside `openSqlite` and `openJson`: Evolu as parity takes it, every author's read together,
 * with no lock of its own. `open`, of kind `evolu`, is this with the folder's lock round its writes (C1, C18).
 */
export interface EvoluOpening {
  readonly openEvolu: (
    store: JudgedStore,
    as: Pick<StoreChoice, "author" | "relay">,
  ) => Promise<DisposableStore<DalboFacts>>;
}

/**
 * The messages with a file in a box, by agent in byte order, then number; none with no JSON store or no boxes (C20).
 * Listed before the rows: a file is written after its row, so one listed first has its row by the time they're read.
 */
export type BoxFiles = (
  ctx: Context,
  root: FilePath,
) => Promise<readonly Inferred<typeof slikNamedSchema>[]>;

/** The first of `files` not in `held`, refused `BOX_NOT_IMPORTED`, or null: pure, in place of `views.contract.ts`'s (C20). */
export type BoxFilesRefusal = (
  files: readonly Inferred<typeof slikNamedSchema>[],
  held: readonly Inferred<typeof slikNamedSchema>[],
) => CommandResult<never> | null;
