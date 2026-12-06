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
import { type FactStore, withIds } from "./store.ts";

/** Where a SQLite store is: a file, or `:memory:`. */
export const sqliteFileSchema = defaultBranded("SqliteFile", z.string().min(1)).schema();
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
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
/** What an insert runs on: a transaction, or the database while `exclusive` holds the lock. */
type Into = Pick<Tx, "run">;

/**
 * Adds one fact as a row of its table, unless its id is there; true when it added it. One insert
 * serves every table: the fact's fields become the table's columns, each through its column's own
 * mapping, so a fact the schema allows always fits its table.
 */
const insert = (
  tx: Into,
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
  const result = tx.run(
    sql`INSERT INTO ${table} (${names}) VALUES (${values}) ON CONFLICT DO NOTHING`,
  );
  return Number(result.changes) > 0;
};

/**
 * The facts in one SQLite file, through Drizzle on Node's own `node:sqlite`. Every agent on the
 * machine opens the same file: WAL lets them read while one writes, and each write is one immediate
 * transaction, so writers queue rather than fail (for up to `busyMs`, after which a write rejects).
 * The file and its tables are made when missing, by the schema's migrations.
 */
export const openSqliteStore = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  author: Agent | null,
  busyMs = 10_000,
): FactStore<S> => {
  const client = new DatabaseSync(file);
  client.exec(`PRAGMA journal_mode = WAL; PRAGMA busy_timeout = ${String(busyMs)};`);
  let locked = false;
  const db = drizzle({ client });
  migrate(db, { migrationsFolder: schema.migrations });
  const writeAll = (into: Into, facts: readonly FactOf<S>[]): number =>
    [...withIds(facts)].filter(([id, { type, ...fields }]) =>
      insert(into, schema.tables[type], id, author, fields),
    ).length;
  return {
    // In a promise, so a write held off past `busyMs` rejects rather than throws.
    write: (facts) =>
      Promise.resolve().then(() => {
        const written = locked
          ? writeAll(db, facts)
          : db.transaction((tx) => writeAll(tx, facts), { behavior: "immediate" });
        return { written, skipped: facts.length - written };
      }),
    list: async (type) => {
      const rows: readonly unknown[] = await db.select().from(schema.tables[type]);
      return rows.map((row) => parseStored(schema.facts[type], row));
    },
    exclusive: async (body) => {
      client.exec("BEGIN IMMEDIATE");
      locked = true;
      try {
        const result = await body();
        client.exec("COMMIT");
        return result;
      } catch (error) {
        client.exec("ROLLBACK");
        throw error;
      } finally {
        locked = false;
      }
    },
    close: () => {
      client.close();
      return Promise.resolve();
    },
  };
};
