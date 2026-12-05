import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { getTableColumns, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-sqlite";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import type { Fact, FactType, Stored } from "./schema.ts";
import { type FactStore, withIds } from "./store.ts";
import { TABLES } from "./tables.ts";

const MIGRATIONS = join(import.meta.dirname, "migrations");

type Db = ReturnType<typeof drizzle>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
/** What an insert runs on: a transaction, or the database while `exclusive` holds the lock. */
type Into = Pick<Tx, "run">;

/**
 * Adds one fact as a row of its table, unless its id is there; true when it added it. One insert
 * serves every table: the fact's fields become the table's columns, each through its column's own
 * mapping (a boolean to 0 or 1), so a fact the schema allows always fits its table.
 */
const insert = (tx: Into, id: string, author: string | null, fact: Fact): boolean => {
  const table: SQLiteTable = TABLES[fact.type];
  const { type: _type, ...body } = fact;
  const row = new Map<string, unknown>([...Object.entries(body), ["id", id], ["author", author]]);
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

/** Each fact type's rows, as the store lists them. */
const listersOver = (db: Db): { readonly [T in FactType]: () => Promise<Stored<T>[]> } => ({
  runStarted: () => db.select().from(TABLES.runStarted),
  runEnded: () => db.select().from(TABLES.runEnded),
  taskRun: () => db.select().from(TABLES.taskRun),
  taskCount: () => db.select().from(TABLES.taskCount),
  smell: () => db.select().from(TABLES.smell),
  slice: () => db.select().from(TABLES.slice),
  sliceUpdate: () => db.select().from(TABLES.sliceUpdate),
  sliceLink: () => db.select().from(TABLES.sliceLink),
  roadmapPlaced: () => db.select().from(TABLES.roadmapPlaced),
  agentState: () => db.select().from(TABLES.agentState),
  area: () => db.select().from(TABLES.area),
  profile: () => db.select().from(TABLES.profile),
  role: () => db.select().from(TABLES.role),
  handOff: () => db.select().from(TABLES.handOff),
  verdict: () => db.select().from(TABLES.verdict),
  message: () => db.select().from(TABLES.message),
  ack: () => db.select().from(TABLES.ack),
  belief: () => db.select().from(TABLES.belief),
  resource: () => db.select().from(TABLES.resource),
  claim: () => db.select().from(TABLES.claim),
  waiting: () => db.select().from(TABLES.waiting),
  release: () => db.select().from(TABLES.release),
  renewal: () => db.select().from(TABLES.renewal),
  mergeAttempt: () => db.select().from(TABLES.mergeAttempt),
  mergeStage: () => db.select().from(TABLES.mergeStage),
  mergeEnded: () => db.select().from(TABLES.mergeEnded),
  mergeLanded: () => db.select().from(TABLES.mergeLanded),
});

/**
 * The facts in one SQLite file, through Drizzle on Node's own `node:sqlite`. Every agent on the
 * machine opens the same file: WAL lets them read while one writes, and each write is one
 * immediate transaction, so writers queue rather than fail (for up to `busy_timeout`).
 *
 * `path` is a file, created with its tables when missing, or ":memory:". `busyMs` is how long a
 * writer waits for another's lock before it fails.
 */
export const openSqliteStore = (
  path: string,
  author: string | null,
  busyMs = 10_000,
): FactStore => {
  const client = new DatabaseSync(path);
  client.exec(`PRAGMA journal_mode = WAL; PRAGMA busy_timeout = ${String(busyMs)};`);
  let locked = false;
  const db = drizzle({ client });
  migrate(db, { migrationsFolder: MIGRATIONS });
  const listers = listersOver(db);
  return {
    // In a promise, so a write held off past `busyMs` rejects rather than throws.
    write: (facts) =>
      Promise.resolve().then(() => {
        const ids = withIds(facts);
        const each = (into: Into) =>
          [...ids].filter(([id, fact]) => insert(into, id, author, fact)).length;
        const written = locked
          ? each(db)
          : db.transaction((tx) => each(tx), { behavior: "immediate" });
        return { written, skipped: facts.length - written };
      }),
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
    list: (type) => listers[type](),
    close: () => {
      client.close();
      return Promise.resolve();
    },
  };
};
