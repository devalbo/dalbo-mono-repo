import {
  type IdOf,
  type Agent,
  type RepoLists,
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactSchemas,
  type LockWait,
  type LockTiming,
  type KeptOf,
  type Written,
  isNamed,
  STORE_FILES,
} from "dalbo-facts";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { SQLITE_TABLES, type SqliteTables } from "#src/tables/sqliteTables.ts";
import { readsOf, readsUnder } from "#src/tables/sqliteReads.ts";
import { heldWrites, inserterOver, removedFrom, SQLITE_SAYS } from "./sqliteWrites.ts";
import { type Transactions, transactionsOn } from "./transactions.ts";
import { type ConnectedHeld, connectedHeld } from "#src/keeping/connected.ts";
import type { ListHeldStore } from "dalbo-store-interface";

/** SQLite's own name for a database in memory, with no file (tests). */
const IN_MEMORY = ":memory:";

/** Where the SQLite store is: a `dalbo-db.sqlite`, never an Evolu database, or `:memory:`. */
export const sqliteFileSchema = defaultBranded(
  "SqliteFile",
  z
    .string()
    .refine(
      (path) => path === IN_MEMORY || isNamed(STORE_FILES.sqlite)(path),
      `the SQLite store's file is named ${STORE_FILES.sqlite}`,
    ),
).schema();
export type SqliteFile = Inferred<typeof sqliteFileSchema>;

/** The folder of migrations drizzle-kit wrote for a schema's tables. */
export const migrationsFolderSchema = defaultBranded(
  "MigrationsFolder",
  z.string().min(1),
).schema();
export type MigrationsFolder = Inferred<typeof migrationsFolderSchema>;

/** What a SQLite store is opened with: the fact schemas, the tables made from them, their migrations. */
export interface SqliteSchema<S extends FactSchemas<S>> {
  readonly facts: S;
  readonly tables: SqliteTables<S>;
  readonly migrations: MigrationsFolder;
  /** The repo's lists, checked at write alone; dalbo's defaults unless given. */
  readonly lists?: RepoLists;
  /** How the version makes a fact's id: `factId` unless given (version 1's, `v1/`). */
  readonly idOf?: IdOf;
}

/** dalbo's facts, as the SQLite store keeps them. */
export const DALBO_SQLITE: SqliteSchema<DalboFacts> = {
  facts: FACTS,
  tables: SQLITE_TABLES,
  migrations: migrationsFolderSchema.parse(join(import.meta.dirname, "migrations")),
};

/**
 * The SQLite store: the store contract, and a write held open while something else is done,
 * undone if that fails (slice-003a1, implementation, chosen 2). Only SQLite can hold a write so,
 * and only the pair (`devParityStore`) asks it to, so it's SQLite's own, not the contract's.
 */
export interface SqliteStore<S extends FactSchemas<S>> extends ListHeldStore<S> {
  /**
   * Writes the facts, all or none, then runs `then` before they're kept: kept once it resolves,
   * undone, and its error rethrown, if it throws. Under `exclusive`, kept means its savepoint
   * released, the COMMIT still `exclusive`'s; outside it, committed.
   */
  readonly writeHeld: (facts: readonly FactOf<S>[], then: () => Promise<void>) => Promise<Written>;
  /** Keeps the rows as `keep` does, held as `writeHeld` holds a write. */
  readonly keepHeld: (rows: readonly KeptOf<S>[], then: () => Promise<void>) => Promise<Written>;
  /**
   * The migration's rewrite of an older dalbo's rows (slice-012c, R8: in place, behind the
   * backup): each of `gone` deleted from every table, and `rows` kept, in one transaction.
   */
  readonly rewrite: (gone: readonly FactId[], rows: readonly KeptOf<S>[]) => Promise<void>;
}

/** Nothing to do before a write is kept. */
const nothing = (): Promise<void> => Promise.resolve();

/** The store's lock, and what each write is all or none in: under the lock a savepoint, else a transaction of its own. */
interface Locking {
  readonly underLock: Transactions["transacted"];
  readonly within: () => Transactions["transacted"];
}

const lockingOver = ({ transacted, savepointed }: Transactions): Locking => {
  const held = new Set<"locked">();
  return {
    within: () => (held.has("locked") ? savepointed : transacted),
    underLock: (body) =>
      transacted(async () => {
        held.add("locked");
        try {
          return await body();
        } finally {
          held.delete("locked");
        }
      }),
  };
};

/** What it's opened with, and whose its writes are. */
interface Whose<S extends FactSchemas<S>> {
  readonly schema: SqliteSchema<S>;
  readonly author: Agent | null;
}

/** Its writes, and what else is done under its lock. */
type SqliteWriting<S extends FactSchemas<S>> = Pick<
  SqliteStore<S>,
  "write" | "writeHeld" | "keep" | "keepHeld" | "rewrite" | "exclusive" | "writeUnderWayEnds"
>;

const writingOver = <S extends FactSchemas<S>>(
  { client, db }: Pick<ConnectedHeld, "client" | "db">,
  { schema, author }: Whose<S>,
  { underLock, within }: Locking,
): SqliteWriting<S> => {
  const insertAll = inserterOver(db, schema);
  const { writeHeld, keepHeld } = heldWrites(schema, author, { insertAll, within });
  return {
    write: (facts) => writeHeld(facts, nothing),
    writeHeld,
    keep: (rows) => keepHeld(rows, nothing),
    keepHeld,
    rewrite: (gone, rows) =>
      underLock(async () => {
        removedFrom(client, schema, gone);
        await keepHeld(rows, nothing);
      }),
    exclusive: (body) => underLock(body),
    writeUnderWayEnds: () => underLock(() => Promise.resolve()),
  };
};

/**
 * The facts in one SQLite file, through Drizzle on Node's own `node:sqlite`. Every agent on the
 * machine opens the same file: WAL lets them read while one writes, and each write is one immediate
 * transaction, so writers queue rather than fail, for up to `lockWait`'s time; then it's `StoreLocked`.
 * The file is opened as it is, never made nor migrated, and only with this dalbo's list, which each read and
 * each write asks again (slice-062); `makeSqliteStore` makes one. `:memory:`, made fresh each time, is migrated. A write is all or
 * none: outside `exclusive`, its own transaction; under it, a savepoint, so a write refused partway
 * keeps nothing even when the body goes on and `exclusive` commits (slice-003a1, Design 3). A
 * refused insert throws `StoreWriteError`, in SQLite's words; a failed COMMIT undoes the
 * transaction and throws `CommitFailed`. Foreign keys are kept on, as SQLite's own checks are;
 * dalbo's tables have none.
 */
export const openSqliteStore = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  author: Agent | null,
  lockWait: LockWait,
  timing: LockTiming,
): SqliteStore<S> => {
  const waited = { file, waitMs: lockWait.ms(), timing };
  const connected = connectedHeld(waited, schema);
  const { client, db, hold, stillItsList } = connected;
  const locking = lockingOver(transactionsOn(client, waited, hold));
  return {
    batches: "all-or-none",
    ...SQLITE_SAYS,
    ...writingOver(connected, { schema, author }, locking),
    ...readsUnder(client, readsOf(client, db, schema), { ...waited, hold }),
    stillItsList,
    [Symbol.asyncDispose]: () => {
      client.close();
      return Promise.resolve();
    },
  };
};
