import { defaultBranded, type Inferred } from "dalbo-brands";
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
import type { ListHeldStore } from "./storeList.contract.ts";
import { storeProblemSchema } from "./storeProblem.ts";

/**
 * A store looked after, with nothing said of what it's kept in. By cl-albo1, 2026-12-28, the third version, for slice-062's first part, the move. In
 * `packages/store-interface/src/`, a package that has what's asked of a store, and no store. `store-sqlite` is the first to give it; `adapters` alone
 * puts the two together, and everything else in `dalbo` is given it. **In the move it does what's done today,** and slice-062 changes that.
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
  readonly opened: (author: Agent | null) => Promise<ListHeldStore<S>>;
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
