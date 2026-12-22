import type { DatabaseSync } from "node:sqlite";
import type { LockHold } from "./json/lockHeld.ts";
import type { LockWait, LockWaitMs } from "./lockWait.ts";
import type { OpenableSqlite } from "./openableSqlite.ts";
import type { DalboFacts, FactSchemas } from "./schema.ts";
import type { Agent } from "./sliceSchema.ts";
import type { SqliteFile } from "./sqliteStore.ts";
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

/** What `factsOver` is given beside what it's given now, and gives to everything that waits. */
export interface GivenLockWait {
  readonly lockWait: LockWait;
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
