import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { getTableColumns, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { z } from "zod";
import type { Agent } from "./sliceSchema.ts";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactSchemas,
  parseStored,
} from "./schema.ts";
import { SQLITE_TABLES, type SqliteTables } from "./sqliteTables.ts";
import { withIds } from "./factId.ts";
import { type FactStore, type Written, writtenOf } from "./store.ts";
import { CommitFailed } from "./commitFailed.ts";
import { StoreWriteError } from "./storeWriteError.ts";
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
}

/** dalbo's facts, as the SQLite store keeps them. */
export const DALBO_SQLITE: SqliteSchema<DalboFacts> = {
  facts: FACTS,
  tables: SQLITE_TABLES,
  migrations: migrationsFolderSchema.parse(join(import.meta.dirname, "migrations")),
};

type Db = ReturnType<typeof drizzle>;

/**
 * Adds one fact as a row of its table, unless its id is there; true when it added it. One insert
 * serves every table: the fact's fields become the table's columns, each through its column's own
 * mapping, so a fact the schema allows always fits its table.
 */
const insert = (
  db: Db,
  table: SQLiteTable,
  id: FactId,
  author: Agent | null,
  fields: object,
): boolean => {
  const row = new Map<string, unknown>([...Object.entries(fields), ["id", id], ["author", author]]);
  const columns = Object.entries(getTableColumns(table));
  const names = sql.join(
    columns.map(([, column]) => sql.identifier(column.name)),
    sql`, `,
  );
  const values = sql.join(
    columns.map(([key, column]) => sql`${column.mapToDriverValue(row.get(key) ?? null)}`),
    sql`, `,
  );
  const result = db.run(
    sql`INSERT INTO ${table} (${names}) VALUES (${values}) ON CONFLICT DO NOTHING`,
  );
  return Number(result.changes) > 0;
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
}

/** Nothing to do before a write is kept. */
const NOTHING = (): Promise<void> => Promise.resolve();

/** The savepoint each write under `exclusive` makes, so it's all or none within the lock. */
const SAVEPOINT = "dalbo_write";

/** What undoes a transaction, and what undoes a savepoint, leaving its transaction open. */
const UNDO = {
  transaction: "ROLLBACK",
  savepoint: `ROLLBACK TO ${SAVEPOINT}; RELEASE ${SAVEPOINT}`,
} as const;
type Undo = (typeof UNDO)[keyof typeof UNDO];

/** How the SQLite store runs a body all or none: its own transaction, or a savepoint within one. */
interface Transactions {
  /** `body` in a transaction of its own: committed once it resolves, undone if it throws. */
  readonly transacted: <R>(body: () => Promise<R>) => Promise<R>;
  /** `body` in a savepoint, within `exclusive`'s transaction: released, or undone if it throws. */
  readonly savepointed: <R>(body: () => Promise<R>) => Promise<R>;
}

/**
 * The SQLite store's transactions on its connection. A failure can end the transaction itself (a
 * trigger's RAISE(ROLLBACK), a full disk), so it's undone only while it's still open; a failed
 * COMMIT is undone and thrown as `CommitFailed`.
 */
const transactionsOn = (client: DatabaseSync): Transactions => {
  const undo = (statements: Undo): void => {
    if (client.isTransaction) {
      client.exec(statements);
    }
  };
  return {
    transacted: async (body) => {
      client.exec("BEGIN IMMEDIATE");
      let result: Awaited<ReturnType<typeof body>>;
      try {
        result = await body();
      } catch (error) {
        undo(UNDO.transaction);
        throw error;
      }
      try {
        client.exec("COMMIT");
      } catch (thrown) {
        undo(UNDO.transaction);
        throw new CommitFailed(thrown);
      }
      return result;
    },
    savepointed: async (body) => {
      client.exec(`SAVEPOINT ${SAVEPOINT}`);
      try {
        const result = await body();
        client.exec(`RELEASE ${SAVEPOINT}`);
        return result;
      } catch (error) {
        undo(UNDO.savepoint);
        throw error;
      }
    },
  };
};

/**
 * Adds each fact not held yet, its id worked out before, giving the ids it added; one refused is
 * thrown as sqlite's refusal.
 */
const inserterOver =
  <S extends FactSchemas<S>>(db: Db, schema: SqliteSchema<S>, author: Agent | null) =>
  (facts: ReadonlyMap<FactId, FactOf<S>>): FactId[] => {
    try {
      return [...facts]
        .filter(([id, { type, ...rest }]) => insert(db, schema.tables[type], id, author, rest))
        .map(([id]) => id);
    } catch (thrown) {
      throw new StoreWriteError("sqlite", thrown);
    }
  };

/** The connection to the file: WAL, waiting `busyMs` for the lock, foreign keys on. */
const connectedTo = (file: SqliteFile, busyMs: number): DatabaseSync => {
  const client = new DatabaseSync(file);
  client.exec(
    `PRAGMA journal_mode = WAL; PRAGMA busy_timeout = ${String(busyMs)}; PRAGMA foreign_keys = ON;`,
  );
  return client;
};

const MEMORY = ":memory:";

/**
 * Makes `file` a store at this dalbo's version: its tables made, or brought up, by the schema's
 * migrations (slice-003a2c, choice 3). Run only by `dalbo init`, and by `facts migrate` to come.
 */
export const makeSqliteStore = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
): void => {
  const client = connectedTo(file, 10_000);
  try {
    migrate(drizzle({ client }), { migrationsFolder: schema.migrations });
  } finally {
    client.close();
  }
};

/**
 * The facts in one SQLite file, through Drizzle on Node's own `node:sqlite`. Every agent on the
 * machine opens the same file: WAL lets them read while one writes, and each write is one immediate
 * transaction, so writers queue rather than fail (for up to `busyMs`, after which a write rejects).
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
  busyMs = 10_000,
): SqliteStore<S> => {
  const client = connectedTo(file, busyMs);
  let locked = false;
  const db = drizzle({ client });
  if (file === MEMORY) {
    migrate(db, { migrationsFolder: schema.migrations });
  }
  const insertAll = inserterOver(db, schema, author);
  const { transacted, savepointed } = transactionsOn(client);
  // In a promise, so a write held off past `busyMs` rejects rather than throws.
  const writeHeld: SqliteStore<S>["writeHeld"] = (facts, then) =>
    Promise.resolve().then(async () => {
      const identified = await withIds(facts);
      const added = await (locked ? savepointed : transacted)(async () => {
        const ids = insertAll(identified);
        await then();
        return ids;
      });
      return writtenOf(facts, added);
    });
  return {
    batches: "all-or-none",
    write: (facts) => writeHeld(facts, NOTHING),
    writeHeld,
    list: async (type) => {
      const rows: readonly unknown[] = await db.select().from(schema.tables[type]);
      return rows.map((row) => parseStored(schema.facts[type], row));
    },
    exclusive: (body) =>
      transacted(async () => {
        locked = true;
        try {
          return await body();
        } finally {
          locked = false;
        }
      }),
    close: () => {
      client.close();
      return Promise.resolve();
    },
  };
};
