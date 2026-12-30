import type { HoldingLock } from "#src/facts/storeHolding.contract.ts";
import type { Backup, Backups, BackupOf, BackupPath } from "#src/facts/layout/backup.ts";
import type {
  Agent,
  AskedById,
  Clock,
  LockHold,
  Locked,
  RelayAddress,
  DalboFacts,
  FactStore,
  HeldStore,
  Readings,
  StoreFolder,
  StoreType,
  RelayPort,
  DatabaseStore,
  JsonRoot,
} from "dalbo-facts";
import type { BringingUp } from "#src/facts/layout/bringUp.ts";
import type { BroughtUp } from "#src/facts/migrating/storeUp.ts";
import type {
  EveryRow,
  FailedWhere,
  ListFound,
  Met,
  Migration,
  SaysOfItself,
  StillCurrent,
} from "dalbo-store-interface";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import type { PagesKeeping, PagesStore } from "#src/facts/layout/keeping.ts";
import type { RewriteFiles } from "#src/facts/migrating/rewriteKept.ts";
import type { Stopped } from "#src/facts/migrating/stoppedBackup.ts";
import type { Filling, Importing, ImportingJson, JsonMade } from "#src/facts/layout/make.ts";
import type { Rebuilding } from "#src/facts/layout/rebuild.ts";
import type { OldRows } from "#src/facts/migrating/classify.ts";
import type { ConfigRead } from "#src/facts/layout/configRead.ts";
import type { ConfigAt } from "#src/workspace/configPorts.ts";
import type { StoreSeen, JudgedStore } from "#src/facts/layout/version.ts";
import type { EvoluDatabase } from "dalbo-store-evolu";
import type { SqliteStore } from "dalbo-store-sqlite";
import type { WriteNotes } from "#src/adapters/opening/writeNotes.ts";

/**
 * The store folder's part of `Facts` (slice-003a2c): what's in it, its lock, a store made, filled,
 * backed up and brought up, and its config written. Only `init`, `facts copy`, `facts migrate` and
 * `facts import` change a folder; every other command only looks.
 */
export interface FolderPorts {
  /** This dalbo's migrations, by name and hash: what a store's version is judged against. */
  readonly known: readonly Migration[];
  /** What's in a store folder, read changing nothing in it (slice-003a2c, Design 1). */
  readonly look: (folder: StoreFolder) => Promise<StoreSeen>;
  /** SQLite's own list of migrations: `init`'s and `facts migrate`'s, which put it and the config right (slice-062, Design 5). */
  readonly sqliteList: (folder: StoreFolder) => Promise<ListFound>;
  /** The folder's config alone, with no store looked at: where the workspace's own config is (slice-043). */
  readonly configOf: (folder: StoreFolder) => Promise<ConfigRead>;
  /**
   * Runs `body` holding the folder's lock, dalbo's one writer's (implementation, choice 2), and
   * gives its result; `StoreLocked` thrown when another dalbo kept it past the wait, which
   * `runRecorded` says for every command (slice-033). `body` is given the hold, for the JSON store's
   * writes under it, which never take the lock again (slice-003a3, chosen 2).
   */
  readonly holdingLock: HoldingLock;
  /** The folder's lock, for stores put together that have none of their own to take it: under `held` where it's given (slice-062f, Design 2). */
  readonly lockedIn: (folder: StoreFolder, held: LockHold | null) => Locked;
  /** The notes of the folder's writes, for the stores put together: a store opened alone makes none (slice-062g, Design 1). */
  readonly writeNotesIn: (folder: StoreFolder) => WriteNotes;
  /** Makes a store whole in `folder`, then closes it: `dalbo init`'s alone (choice 3). */
  readonly make: (folder: StoreFolder, store: DatabaseStore, author: Agent) => Promise<void>;
  /** A lost SQLite file filled apart, then put in its place: `facts copy`'s (choice 9). */
  readonly fillSqlite: (folder: StoreFolder, runner: Agent) => Promise<Filling>;
  /** The JSON store's folder, `<root>/store`, made where the judged config says, or left as it is. */
  readonly makeJson: (store: JudgedStore) => Promise<JsonMade>;
  /**
   * A store built apart by `facts import`, then put in place, or dropped (slice-003a2d); with
   * `json`, a JSON store too, built at a root of its own there, at `json.version`, and its `store/`
   * moved to `<json.root>/store/` once done (slice-012c, item 166; cl-albo1 msg 504).
   */
  readonly importing: (folder: StoreFolder, json: ImportingJson | null) => Promise<Importing>;
  /** Writes the folder's config whole, renamed over the old (choice 10). */
  readonly writeConfig: (folder: StoreFolder, config: StoreConfig) => Promise<void>;
  /** One store backed up under `backups/` beside the folder, `-partial` until whole (choice 8). */
  readonly backUp: (
    folder: StoreFolder,
    of: BackupOf,
    now: ReturnType<Clock["now"]>,
  ) => Promise<BackupPath>;
  /** This repo's backups of one store: whole ones oldest first, and any left partway. */
  readonly backups: (folder: StoreFolder, of: BackupOf) => Promise<Backups>;
  /**
   * One store brought up to this dalbo's version (Design 2, its 4 and 5): SQLite's migrations run;
   * each author's Evolu database opened. Whose those were, SQLite's none.
   */
  readonly bringUp: (
    folder: StoreFolder,
    store: DatabaseStore,
    how: BringingUp,
  ) => Promise<BroughtUp>;
  /**
   * The backup made by the `facts migrate` that left SQLite's file past its config, at `at`: the old rows are in it (slice-062, Design 6). Null
   * where there's none, or the newest isn't that run's.
   */
  readonly stoppedBackup: (folder: StoreFolder, stopped: Stopped) => Promise<Backup | null>;
  /** What a rewrite of old rows comes of, kept while it's done (slice-062b, Design 6). */
  readonly rewriteFiles: RewriteFiles;
  /**
   * The JSON store at `root` looked after, its lock `folder`'s, had already by whoever gives its hold (slice-062c): `facts migrate`'s, which has its old
   * rows rewritten before its config's claim is moved (slice-012c, Design 7, A and R8).
   */
  readonly jsonIn: (folder: StoreFolder, root: JsonRoot, held: LockHold) => PagesKeeping;
  /**
   * A version-1 store's rows, for its rebuild (slice-003a2a, implementation 5), changing none of
   * its bytes: SQLite's from a copy; Evolu's, every author's database together.
   */
  readonly readOld: (folder: StoreFolder, store: DatabaseStore) => Promise<OldRows>;
  /** The folder's rebuild: its files beside the stores, and the moves (implementation 5). */
  readonly rebuilding: (folder: StoreFolder) => Rebuilding;
}

/**
 * Which store to open, as whom, and the relay its author's Evolu database syncs through.
 */
export interface OneChosen {
  readonly kind: StoreType;
  readonly author: Agent;
  readonly relay: RelayAddress;
  /** The lock's hold the JSON store's writes use, never taking it (slice-003a3, chosen 2). */
  readonly held: LockHold | null;
  /** What the JSON store asks before it replays a journal: the judging it was opened by, again (slice-033b). */
  readonly stillCurrent: StillCurrent;
}

/** The stores together, chosen: they meet the writes that were stopped, and a store opened alone meets none (slice-062g). */
export interface TogetherChosen extends OneChosen {
  readonly kind: "parity";
  /** Told of each write that was stopped, as it's met. */
  readonly met: (met: Met) => void;
}
interface AloneChosen extends OneChosen {
  readonly kind: Exclude<StoreType, TogetherChosen["kind"]>;
}
export type StoreChoice = AloneChosen | TogetherChosen;

/** What of the choice the JSON store is opened with, and what Evolu is. */
export type JsonChoice = Pick<StoreChoice, "author" | "held" | "stillCurrent">;
export type EvoluChoice = Pick<StoreChoice, "author" | "relay">;

/** A store as it's opened: what a command's two calls are made of, with it (slice-033c), and its rows by their ids (slice-062g). */
export type OpenedStore = FactStore<DalboFacts> &
  Readings<DalboFacts> &
  AskedById<DalboFacts> &
  SaysOfItself;

/** The store that keeps pages, and the folder it keeps them in. */
export interface PagesStoreAt extends PagesStore {
  readonly root: JsonRoot;
}

/** dalbo's facts (src/facts): the stores, and the relay their Evolu authors sync through. */
export interface Facts extends FolderPorts {
  /** The workspace's config at a place (slice-043): the JSON store reads its flag by it, and a command its settings. */
  readonly configAt: ConfigAt;
  /** Opens the chosen store, in a folder judged current for it (slice-003a2c, choice 5). */
  readonly open: (store: JudgedStore, choice: StoreChoice) => Promise<OpenedStore>;
  /**
   * Opens SQLite as `author`, as the pair takes it: with its held write (`writeHeld`), which only
   * SQLite has (slice-003a1, implementation, chosen 2, made at 3.2).
   */
  readonly openSqlite: (store: JudgedStore, author: Agent) => Promise<SqliteStore<DalboFacts>>;
  /**
   * Opens the JSON store as `author`, as the trio takes it: with its writes under a hold, which its
   * writes use when it's given one (slice-003a3, chosen 2).
   */
  readonly openJson: (store: JudgedStore, as: JsonChoice) => Promise<PagesStore>;
  /** Where a store refused a write, by its own package: asked of one that may not be open (slice-062e). */
  readonly failedWhere: (store: HeldStore) => FailedWhere;
  /** Opens the store that keeps pages, alone, so another store's damage stops no page (slice-062e); null where none of the workspace's does. */
  readonly openPages: (store: JudgedStore, as: JsonChoice) => Promise<PagesStoreAt | null>;
  /**
   * Opens Evolu as parity takes it: every author's database read together, with no lock of its own,
   * since parity's order holds; `open`, of kind `evolu`, is this under the folder's lock (slice-033, C18).
   */
  readonly openEvolu: (store: JudgedStore, as: EvoluChoice) => Promise<EvoluDatabase<DalboFacts>>;
  /** Every row SQLite or Evolu has, whoever wrote it, to be read and closed: what a store built is checked by (slice-062b, Design 5). */
  readonly everyRow: (store: JudgedStore, of: DatabaseStore) => Promise<EveryRow<DalboFacts>>;
  /** Serves the relay from `folder`, and tells `started` where; resolves once stopped. */
  readonly serveRelay: (
    folder: StoreFolder,
    port: RelayPort,
    started: (address: RelayAddress) => void,
  ) => Promise<void>;
}
