import { counted, defaultBranded, type Inferred, shownWordsSchema } from "dalbo-brands";
import type {
  Agent,
  AskedById,
  FactId,
  FactOf,
  FactSchema,
  FactSchemas,
  FactStore,
  FactTypeName,
  KeptOf,
  OldRow,
  Readings,
  StoreFolder,
  Written,
} from "dalbo-facts";
import { z } from "zod";

/**
 * A store looked after, with nothing said of what it's kept in. By cl-albo1, 2026-12-28, the third version, for slice-062's first part, the move. In
 * `packages/store-interface/src/`, a package that has what's asked of a store, and no store. `store-sqlite` is the first to give it; `adapters` alone
 * puts the two together, and everything else in `dalbo` is given it. **In the move it does what's done today,** and slice-062 changes that.
 */

export const migrationNameSchema = defaultBranded(
  "MigrationName",
  z.string().regex(/^\d{14}_[a-z0-9_]+$/u),
).schema();
export const migrationHashSchema = defaultBranded(
  "MigrationHash",
  z.string().regex(/^[0-9a-f]{64}$/u),
).schema();
/** Known by its name and its hash, both. This and the two above move from `dalbo` as they are. */
export const migrationSchema = z.strictObject({
  name: migrationNameSchema,
  hash: migrationHashSchema,
});
export type Migration = Inferred<typeof migrationSchema>;

/** Why a store's files couldn't be read, in the words of what reads them. */
export const storeSaidSchema = defaultBranded("StoreSaid", z.string().min(1)).schema();

/** Moved from slice-033d's `trouble.contract.ts` as it was (devalbo's yes to the addition, 2026-12-28). */
/** SQLite's own result number, whole and never its low byte: 1811 says a trigger refused it, where 19 says only that something did. Looked for in the error's cause too, since Drizzle puts its own round SQLite's. */
export const sqliteNumberSchema = counted("SQLite's result number", z.int().positive());

/**
 * What was wrong in a store, as its kind of store knows it (devalbo, 2026-12-28: "a message with info about the error (e.g. SQLite error number, but other store types might have issue
 * details, also)"). A store of a new kind adds its own here, and a `switch` over this has no `default`.
 */
export const storeProblemSchema = z.discriminatedUnion("is", [
  /** SQLite's, in its own store and in Evolu's, which is kept in one. */
  z.strictObject({ is: z.literal("sqlite"), number: sqliteNumberSchema }),
  /** The computer wouldn't: its own code, as `ENOSPC` for a full disk or `EACCES` for a file that can't be written. */
  z.strictObject({ is: z.literal("file"), code: shownWordsSchema }),
  /** The JSON store: a line of a log that's no fact. The log's path is from the store's root. */
  z.strictObject({
    is: z.literal("log-line"),
    log: shownWordsSchema,
    line: counted("a line of a log", z.int().positive()),
  }),
  /** The stores hold different facts: how many are in one and not in another. */
  z.strictObject({
    is: z.literal("differ"),
    facts: counted("facts that differ", z.int().positive()),
  }),
  /** None of these: the error's name. */
  z.strictObject({ is: z.literal("other"), name: shownWordsSchema }),
]);
export type StoreProblem = Inferred<typeof storeProblemSchema>;

/**
 * What a store's list of migrations is found to be. `none`: its file is there with no list of dalbo's, empty or somebody else's. One that's busy past the wait
 * is `StoreLocked`, thrown, and one that can't be opened for its permissions `StoreUnwritable`, as they are.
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

/** The kinds whose tables are read, each as an older dalbo wrote it. */
export type KindsAsWritten = ReadonlyMap<FactTypeName, FactSchema>;

/** One store in one folder. How long it waits for a lock, and what times it, are given as it's made, by `adapters`. */
export interface StoreKeeping<S extends FactSchemas<S>> {
  /** Whether its files are there. It opens nothing and makes nothing. */
  readonly isThere: () => boolean;
  /** Its list. How it's read is the store's own. */
  readonly listFound: () => Promise<ListFound>;
  /** Made at this dalbo's version, where there's none; or brought up to it, by the migrations it lacks, all or none. No old row is written again. */
  readonly broughtUp: () => Promise<void>;
  /** Copied whole into `to`, a folder that's there, as of one moment, with others writing or not. */
  readonly copiedTo: (to: StoreFolder) => Promise<void>;
  /**
   * Each row of the tables these kinds have, before any migration is run, and none of them checked: whoever asks checks each by its own kinds. A table that isn't
   * there has none. It changes no row, and may leave the store's working files beside it (SQLite's `-shm` and `-wal`), so who may change nothing asks it of a copy.
   */
  readonly rowsAsWritten: (kinds: KindsAsWritten) => Promise<readonly OldRow[]>;
  /** `gone` deleted and `rows` kept, in one transaction. */
  readonly rewritten: (gone: readonly FactId[], rows: readonly KeptOf<S>[]) => Promise<void>;
  /** Open for reads and writes. A row's id is made with its author, so one is given; null where only rows that have theirs are kept. */
  readonly opened: (author: Agent | null) => Promise<WriteHoldingStore<S>>;
}

/** The same store in another folder: one being filled, or a backup. */
export type KeepingIn<S extends FactSchemas<S>> = (folder: StoreFolder) => StoreKeeping<S>;

/**
 * A store that can hold a write open while another store is written, undone if that fails. SQLite's alone can today, and the pair and the trio ask it to.
 * It's what `SqliteStore` has, but `rewrite`, which is `StoreKeeping`'s.
 */
export interface WriteHoldingStore<S extends FactSchemas<S>>
  extends FactStore<S>, Readings<S>, AskedById<S> {
  readonly writeHeld: (facts: readonly FactOf<S>[], then: () => Promise<void>) => Promise<Written>;
  readonly keepHeld: (rows: readonly KeptOf<S>[], then: () => Promise<void>) => Promise<Written>;
}
