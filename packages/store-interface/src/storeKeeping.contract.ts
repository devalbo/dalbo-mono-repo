import {
  counted,
  defaultBranded,
  type Inferred,
  type ShownWords,
  shownWordsSchema,
} from "dalbo-brands";
import {
  type Agent,
  type AskedById,
  type DatabaseStore,
  factIdSchema,
  factTypeNameSchema,
  type FactOf,
  type FactSchema,
  type FactSchemas,
  type FactStore,
  type FactTypeName,
  type FilePath,
  type HeldStore,
  type KeptOf,
  type LockWaitMs,
  type OldRow,
  type Readings,
  type StoreFolder,
  type Written,
} from "dalbo-facts";
import { z } from "zod";
import { storeProblemSchema } from "./storeProblem.ts";
import type { SaysWhatItNeverTakes } from "./someStores.contract.ts";
import type { SaysOfItself } from "./storeSays.contract.ts";

/**
 * A store looked after, with nothing said of what it's kept in. By cl-albo1, 2026-12-28, for slice-062c: slice-062b's, so that the JSON store fits it too. In
 * `packages/store-interface/src/`, a package that has what's asked of a store, and no store. `store-sqlite`, `store-evolu` and `store-json` give it; `adapters` alone
 * puts them together, and everything else in `dalbo` is given it, and never asks how a store is kept.
 */

export const migrationNameSchema = defaultBranded(
  "MigrationName",
  z.string().regex(/^\d{14}_[a-z0-9_]+$/u, "a migration's folder name, as 20261206171733_facts"),
).schema();
export type MigrationName = Inferred<typeof migrationNameSchema>;
export const migrationHashSchema = defaultBranded(
  "MigrationHash",
  z.string().regex(/^[0-9a-f]{64}$/u, "64 lowercase hex digits"),
).schema();
/** Known by its name and its hash, both. This and the two above move from `dalbo` as they are. */
export const migrationSchema = z.strictObject({
  name: migrationNameSchema,
  hash: migrationHashSchema,
});
export type Migration = Inferred<typeof migrationSchema>;

/** Why a store's files couldn't be read, in the words of what reads them. */
export const storeSaidSchema = defaultBranded("StoreSaid", z.string().min(1)).schema();
export type StoreSaid = Inferred<typeof storeSaidSchema>;

/**
 * What a store's list of migrations is found to be. `none`: its file is there with no list of dalbo's, empty or somebody else's. One that's busy past the wait
 * is `StoreLocked`, thrown, and one that can't be opened for its permissions `StoreUnwritableError`, as they are.
 */
export const listFoundSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("no-file") }),
  z.strictObject({ is: z.literal("none") }),
  z.strictObject({
    is: z.literal("unreadable"),
    why: storeSaidSchema,
    problem: storeProblemSchema,
  }),
  z.strictObject({ is: z.literal("list"), migrations: z.array(migrationSchema).min(1) }),
]);
export type ListFound = Inferred<typeof listFoundSchema>;

/** The tables to read, each with every field any dalbo gave it. A field a row was written without comes back null: one kind may have had two shapes. */
export type KindsAsWritten = ReadonlyMap<FactTypeName, FactSchema>;

/** Where a line is, in a store kept in files: its log, from the store's root, and which line. */
export const lineAtSchema = z.strictObject({
  log: shownWordsSchema,
  line: counted("a line of a log", z.number().int().positive()),
});
/** A row as it was written, and where: what a refusal names beside its id. Null for a store that's a database. */
export interface RowAsWritten extends OldRow {
  readonly at: Inferred<typeof lineAtSchema> | null;
}

/** Where a store syncs, as it's said to a person. */
export const syncsAtSchema = defaultBranded("SyncsAt", z.string().min(1)).schema();

/** A row to delete: its kind, whose table it's in, and its id. Moves from `store-evolu`. */
export const goneRowSchema = z.strictObject({ type: factTypeNameSchema, id: factIdSchema });
export type GoneRow = Inferred<typeof goneRowSchema>;

/** An older dalbo's rows written again. `runner` is whose the rows about the rewrite are, and may have nothing here yet. */
export interface Rewriting<S extends FactSchemas<S>> {
  readonly runner: Agent;
  readonly gone: readonly GoneRow[];
  readonly rows: readonly KeptOf<S>[];
}

/** Every row a store holds, whoever wrote it, each once, however many times its line is there. */
export interface EveryRow<S extends FactSchemas<S>>
  extends Pick<FactStore<S>, "list">, AsyncDisposable {}

/**
 * One store in one folder. How long it waits for a lock, what times it, and **every table it may meet** are given as it's made,
 * by `adapters`: the retired ones to the keeping that `facts migrate` uses, and to no other, so no store gains a table nobody writes. `Opens` is the store it opens, and `For` whom it can be opened for: null too, where a store can be opened for nobody.
 */
export interface StoreKeeping<
  S extends FactSchemas<S>,
  Opens extends FactStore<S>,
  For extends Agent | null,
> {
  /** Whether its files are there. It opens nothing and makes nothing. */
  readonly isThere: () => boolean;
  /** Ready for `author` to write, at this dalbo's version: made where it isn't there. Two at once end with one. One that's older is `broughtUp`'s, and this isn't asked of it. */
  readonly madeFor: (author: Agent) => Promise<void>;
  /** What's there brought up to this dalbo's version. It makes nothing where there's nothing, and writes no old row again. Whose were opened, where each author has their own. */
  readonly broughtUp: () => Promise<readonly Agent[]>;
  /**
   * Each row of these tables, once, whoever wrote it, a line that's in a log twice among them, before anything is brought up, and none of them checked: whoever asks checks each by its own kinds. A table
   * that isn't there has none. **A row of a kind that wasn't asked for is given too, where it's met,** as a log holds every kind, for whoever asks to refuse. **A write that was stopped partway is finished first,** where the store does that as it opens, or its rows would be lost. A line that's no row at all is `LineUnreadableError`, thrown. **Else it changes no row,** and may make a table that's lacking or leave the store's working files, so who may change nothing asks it of a copy.
   */
  readonly rowsAsWritten: (tables: KindsAsWritten) => Promise<readonly RowAsWritten[]>;
  /**
   * `gone` deleted, in each database that holds the row, and `rows` kept, **all or none in each database.** Asked after `rowsAsWritten` and `broughtUp`. A row
   * that's there already, or gone already, is passed over, so the same asked again after a stop between two databases ends the same. A row whose author, the
   * runner apart, has no database here is refused before any row is changed. Whose database was made for it: the runner's, or nobody's.
   */
  readonly rewritten: (rewriting: Rewriting<S>) => Promise<readonly Agent[]>;
  /** Every row, to be read and closed: what an export reads. */
  readonly everyRow: () => Promise<EveryRow<S>>;
  /** Open for reads and writes. A row's id is made with its author, so one is given; null where only rows that have theirs are kept. */
  readonly opened: (author: For) => Promise<Opens>;
}

/** A store that can be copied while it's in use, for a backup. SQLite's and Evolu's can. The JSON store's history is git's, and nobody asks it for one. */
export interface CopiesItself {
  /**
   * Copied whole into `to`, a folder that's there, with others writing or not. **Each database is as of one moment,** and where there's more than one they may
   * be of moments apart. All that opening the copy needs goes with it, the authors' secrets too, and not one that's being made. One that never holds still within the lock's wait is `StoreNeverStillError`, thrown: never the last try kept.
   */
  readonly copiedTo: (to: StoreFolder) => Promise<void>;
}

/** A store whose version is a list of migrations it keeps. SQLite's does, and the others don't. */
export interface KeepsItsList {
  readonly listFound: () => Promise<ListFound>;
}

/**
 * A line of a log that's no fact, in a store kept in files: the JSON store's. **Apart from `StoreUnreadableError`,** since whoever catches
 * this says to put the line back from git, which a database hasn't (cl-vk7/789).
 */
export interface LineUnreadable extends Error, Inferred<typeof lineAtSchema> {
  readonly name: "LineUnreadableError";
  /** Which store it's from, as a trouble report names it. */
  readonly store: HeldStore;
  /** Where the store keeps its files. */
  readonly root: FilePath;
  /** Why it's no fact. */
  readonly why: ShownWords;
}
/** A database that was being written each time it was copied, till the wait was over: `of` is whose, null for everybody's. */
export interface StoreNeverStill extends Error {
  readonly name: "StoreNeverStillError";
  readonly store: DatabaseStore;
  readonly of: Agent | null;
  readonly waitMs: LockWaitMs;
}
/** The relay a store syncs with was reached, and didn't answer in time (named by devalbo, 2026-12-29). */
export interface RelaySyncSlow extends Error {
  readonly name: "RelaySyncSlowError";
  readonly store: DatabaseStore;
  readonly at: Inferred<typeof syncsAtSchema>;
  readonly waitMs: LockWaitMs;
}

/** The same store in another folder: one being filled, or a backup. */
export type KeepingIn<
  S extends FactSchemas<S>,
  Opens extends FactStore<S>,
  For extends Agent | null,
> = (folder: StoreFolder) => StoreKeeping<S, Opens, For>;

/**
 * A store that can hold a write open while another store is written, undone if that fails. SQLite's alone can today, and the pair and the trio ask it to.
 * It's what `SqliteStore` has, but `rewrite`, which is `StoreKeeping`'s.
 */
export interface WriteHoldingStore<S extends FactSchemas<S>>
  extends FactStore<S>, Readings<S>, AskedById<S>, SaysOfItself, SaysWhatItNeverTakes<S> {
  readonly writeHeld: (facts: readonly FactOf<S>[], then: () => Promise<void>) => Promise<Written>;
  readonly keepHeld: (rows: readonly KeptOf<S>[], then: () => Promise<void>) => Promise<Written>;
}
