import type { IdOf } from "./factId.ts";
import { join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import { z } from "zod";
import type { Agent } from "./sliceSchema.ts";
import type { RepoLists } from "./kinds/lists.ts";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactSchemas,
  factTypeNameSchema,
  parseStored,
} from "./schema.ts";
import { SQLITE_TABLES, type SqliteTables, tableNameOf } from "./sqliteTables.ts";
import type { LockWait, LockWaitMs } from "./lockWait.ts";
import type { LockTiming } from "./basics/lockTiming.ts";
import { lockedWhenBusy, openedSqlite, type SqliteConnection, writeLocked } from "./sqliteFile.ts";
import { StoreLocked } from "./json/storeLocked.ts";
import type { FactStore, KeptOf, Written } from "./store.ts";
import { heldWrites, inserterOver } from "./sqlite/sqliteWrites.ts";
import { type Transactions, transactionsOn } from "./sqlite/transactions.ts";
import { isNamed, STORE_FILES } from "./storeWhere.ts";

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
export interface SqliteStore<S extends FactSchemas<S>> extends FactStore<S> {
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
const NOTHING = (): Promise<void> => Promise.resolve();

/** The connection to the file: WAL, waiting `waitMs` for the lock, foreign keys on; closed again if it's refused. */
const connectedTo = (file: SqliteFile, waitMs: LockWaitMs, timing: LockTiming): SqliteConnection =>
  lockedWhenBusy(file, waitMs, timing, () => {
    const client = openedSqlite(file, { waitMs, readOnly: false });
    try {
      client.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    } catch (refused) {
      client.close();
      throw refused;
    }
    return client;
  });

const MEMORY = ":memory:";

/** Version 1's tables, which the sixth migration drops (slice-003a2a). */
const VERSION_ONE_TABLES = ["slice", "slice_update", "slice_started"];

/** Whether a schema keeps version 1's tables, as version 1's own do (`v1/`): this dalbo's drops them. */
const keepsVersionOne = <S extends FactSchemas<S>>(schema: SqliteSchema<S>): boolean =>
  Object.keys(schema.tables).includes("slice");

/** A store whose version-1 rows a migration would drop: rebuilt, never brought up in place. */
export class VersionOneRowsHeld extends Error {
  constructor(rows: number) {
    super(
      `this store holds ${String(rows)} rows of version 1, which this dalbo's migration would drop: it's rebuilt, by facts migrate, never brought up in place`,
    );
    this.name = "VersionOneRowsHeld";
  }
}

/**
 * The guard on the file itself (slice-003a2a, Design 5): no schema that drops version 1's tables is
 * migrated onto a file whose version-1 tables hold a row, so no path can drop them. Once they're
 * dropped, or never made, it passes.
 */
const refuseVersionOneRows = (client: SqliteConnection): void => {
  const tables = new Set(
    client
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((row) => String(row.name)),
  );
  const rows = VERSION_ONE_TABLES.filter((table) => tables.has(table)).reduce(
    (sum, table) =>
      sum + Number(client.prepare(`SELECT count(*) AS rows FROM \`${table}\``).get()?.rows),
    0,
  );
  if (rows > 0) throw new VersionOneRowsHeld(rows);
};

/** The schema's migrations run on the file, one held off refused as any lock's is, and any failure said in SQLite's words. */
const migrated = <S extends FactSchemas<S>>(
  client: SqliteConnection,
  { migrations }: SqliteSchema<S>,
  file: SqliteFile,
  waitMs: LockWaitMs,
  timing: LockTiming,
): void => {
  lockedWhenBusy(file, waitMs, timing, () => {
    migrate(drizzle({ client }), { migrationsFolder: migrations });
  });
};

/**
 * Makes `file` a store at this dalbo's version: its tables made, or brought up, by the schema's
 * migrations (slice-003a2c, choice 3). Run only by `dalbo init`, and by `facts migrate` to come.
 * Drizzle takes the lock inside its own transaction, where it can't be timed: so the lock is taken
 * and let go just before, for the wait, and the migration is the hold (slice-033a).
 */
export const makeSqliteStore = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
): void => {
  const waitMs = lockWait.ms();
  using client = connectedTo(file, waitMs, timing);
  lockedWhenBusy(file, waitMs, timing, () => {
    if (!keepsVersionOne(schema)) refuseVersionOneRows(client);
  });
  const letGo = writeLocked(file, waitMs, timing, () => {
    client.exec("BEGIN IMMEDIATE; ROLLBACK");
  });
  try {
    migrated(client, schema, file, waitMs, timing);
  } catch (thrown) {
    // refused after all, by one that got in between: never held, so no hold is told
    if (!(thrown instanceof StoreLocked)) letGo();
    throw thrown;
  }
  letGo();
};

/** `body` in one transaction, `held.locked` while it runs, so each write in it is a savepoint. */
const underLockOf =
  (transacted: Transactions["transacted"], held: { locked: boolean }) =>
  <R>(body: () => Promise<R>): Promise<R> =>
    transacted(async () => {
      held.locked = true;
      try {
        return await body();
      } finally {
        held.locked = false;
      }
    });

/** Each of `gone` deleted from every table: the migration's rewrite's (slice-012c, R8). */
const removedFrom = <S extends FactSchemas<S>>(
  client: SqliteConnection,
  schema: SqliteSchema<S>,
  gone: readonly FactId[],
): void => {
  for (const type of Object.keys(schema.tables)) {
    const table = tableNameOf(factTypeNameSchema.parse(type));
    const remove = client.prepare(`DELETE FROM "${table}" WHERE id = ?`);
    for (const id of gone) remove.run(id);
  }
};

/**
 * The facts in one SQLite file, through Drizzle on Node's own `node:sqlite`. Every agent on the
 * machine opens the same file: WAL lets them read while one writes, and each write is one immediate
 * transaction, so writers queue rather than fail, for up to `lockWait`'s time; then it's `StoreLocked`.
 * The file is opened as it is, never migrated: only a store judged current is opened, and
 * `makeSqliteStore` makes one (slice-003a2c, choice 3); `:memory:`, made fresh each time, is. A write is all or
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
  const waitMs = lockWait.ms();
  const client = connectedTo(file, waitMs, timing);
  const held = { locked: false };
  const db = drizzle({ client });
  if (file === MEMORY) {
    migrated(client, schema, file, waitMs, timing);
  }
  const transactions = transactionsOn(client, file, waitMs, timing);
  const { transacted } = transactions;
  const underLock = underLockOf(transacted, held);
  const { writeHeld, keepHeld } = heldWrites(
    schema,
    inserterOver(db, schema),
    () => (held.locked ? transactions.savepointed : transacted),
    author,
  );
  return {
    batches: "all-or-none",
    write: (facts) => writeHeld(facts, NOTHING),
    writeHeld,
    keep: (rows) => keepHeld(rows, NOTHING),
    keepHeld,
    list: (type) =>
      Promise.resolve().then(() => {
        // Synchronous, by `.all()`: awaited, SQLite's busy would come after `lockedWhenBusy` had returned.
        const rows = lockedWhenBusy(file, waitMs, timing, (): readonly unknown[] =>
          db.select().from(schema.tables[type]).all(),
        );
        return rows.map((row) => parseStored(schema.facts[type], row));
      }),
    rewrite: (gone, rows) =>
      underLock(async () => {
        removedFrom(client, schema, gone);
        await keepHeld(rows, NOTHING);
      }),
    exclusive: (body) => underLock(body),
    [Symbol.asyncDispose]: () => {
      client.close();
      return Promise.resolve();
    },
  };
};
