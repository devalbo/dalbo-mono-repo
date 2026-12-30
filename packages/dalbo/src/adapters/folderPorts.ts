import type { FilledWith } from "dalbo-store-combined";
import type { SeveralKeptWhole, StoreOfFolder } from "dalbo-store-interface";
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
  FactId,
} from "dalbo-facts";
import type {
  EveryRow,
  FailedWhere,
  Met,
  Migration,
  SaysOfItself,
  StillCurrent,
} from "dalbo-store-interface";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import type { PagesKeeping, PagesStore, StoreToMigrate } from "#src/facts/layout/keeping.ts";
import type { MigrateFile } from "#src/facts/migrating/migrateKept.ts";
import type { RewriteFiles } from "#src/facts/migrating/rewriteKept.ts";
import type { Stopped } from "#src/facts/migrating/stoppedBackup.ts";
import type { Filling, Importing, JsonMade } from "#src/facts/layout/made.ts";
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
  /** Each store that the folder may keep in itself, whatever its config says, or with none: where, and its own list, which `init` and `facts migrate` put right with the config (slice-062, Design 5; slice-062h, Design 8). */
  readonly inFolder: (folder: StoreFolder) => readonly InFolder[];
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
  /** Whether one store's files are there: it opens nothing. */
  readonly isThere: (judged: JudgedStore, store: HeldStore) => boolean;
  /** Makes a store whole in `folder`, then closes it: `dalbo init`'s alone (choice 3). */
  readonly make: (folder: StoreFolder, store: DatabaseStore, author: Agent) => Promise<void>;
  /** A lost SQLite file filled apart, then put in its place: `facts copy`'s (choice 9). */
  readonly fillSqlite: (folder: StoreFolder, runner: Agent) => Promise<Filling>;
  /** The JSON store's folder, `<root>/store`, made where the judged config says, or left as it is. */
  readonly makeJson: (store: JudgedStore) => Promise<JsonMade>;
  /**
   * The stores `config` names built apart by `facts import`, then put in place, or dropped (slice-003a2d): the JSON
   * store's at a root of its own there, and its `store/` moved to the config's root once done (slice-012c, item 166; cl-albo1 msg 504).
   */
  readonly importing: (folder: StoreFolder, config: StoreConfig) => Promise<Importing>;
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
  /** Each store the folder holds as `facts migrate` goes over it, whatever its version (slice-062h, Design 3). */
  readonly storesToMigrate: (asked: MigrateAsked) => readonly StoreToMigrate[];
  /** What a run of `facts migrate` brings them all to, kept while it's done (slice-062h, Design 3). */
  readonly migrateFile: MigrateFile;
}

/** The stores a folder holds, in the config's order, where the JSON store's files are, and the hold of the folder's lock. */
export interface MigrateAsked extends Pick<JudgedStore, "folder" | "holds" | "recordsFolder"> {
  readonly held: LockHold;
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

/** The folder's stores, each to be made, filled or read: who asks, and how each is opened. */
export interface StoresAsked extends Omit<StoreChoice, "kind" | "author"> {
  readonly judged: JudgedStore;
  readonly me: Agent;
}
type OfFolder = StoreOfFolder<DalboFacts, FactStore<DalboFacts>, Agent>;
/** One store of a folder by itself, with what it can do: what `init` and `facts import` ask of it (slice-062h, Design 8). */
export interface FolderStore extends Pick<OfFolder, "store" | "keptAt" | "copiedBy"> {
  readonly keeping: Pick<OfFolder["keeping"], "isThere" | "madeFor" | "opened" | "everyRow">;
}

/** A store that a folder keeps in itself, asked of before it's opened, and where there may be no config (slice-062h, Design 8). */
export interface InFolder {
  /** To be shown, and to ask for its backups. */
  readonly store: DatabaseStore;
  readonly keptAt: Extract<OfFolder["keptAt"], { readonly is: "in-the-folder" }>;
  readonly backup: Pick<NonNullable<OfFolder["backup"]>, "holds">;
  /** Null for one that keeps no list of its migrations: its version is the config's word alone. */
  readonly list: Pick<NonNullable<OfFolder["list"]>, "listFound"> | null;
}

/** A row that a store never takes, being over its size. */
export interface TooBig {
  readonly store: HeldStore;
  readonly id: FactId;
}

/** The folder's stores to be made whole, and by whom: asked under its lock, so its hold is given. */
export interface WholeAsked extends Omit<StoreChoice, "kind" | "held"> {
  readonly judged: JudgedStore;
  readonly missing: readonly HeldStore[];
  /** Rows found over a store's size, whoever copies them: it isn't given them (slice-062h, Design 3). */
  readonly tooBig: readonly TooBig[];
  readonly held: LockHold;
  /** Whether what's thrown is no store's fault, so it's thrown on as it is. */
  readonly isNotTheStores: FilledWith<DalboFacts>["isNotTheStores"];
}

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
  /** The stores a folder holds, two or three, made whole together: each given what it lacks (slice-062h, Design 2). */
  readonly wholeOf: (asked: WholeAsked) => SeveralKeptWhole;
  /** Each store the judged config holds, by itself (slice-062h, Design 8). */
  readonly storesOf: (asked: StoresAsked) => readonly FolderStore[];
  /** Serves the relay from `folder`, and tells `started` where; resolves once stopped. */
  readonly serveRelay: (
    folder: StoreFolder,
    port: RelayPort,
    started: (address: RelayAddress) => void,
  ) => Promise<void>;
}
/** The same, before its stores are put together: `parityOver` gives what's asked of them all, or of each. */
export type FactsApart = Omit<Facts, "wholeOf" | "storesOf">;
