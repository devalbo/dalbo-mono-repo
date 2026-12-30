import { sqliteReason } from "./reason.ts";
import { getTableColumns, sql } from "drizzle-orm";
import type { drizzle } from "drizzle-orm/node-sqlite";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import {
  factTypeNameSchema,
  withIds,
  type FactId,
  type FactOf,
  type FactSchemas,
  type Agent,
  checkFacts,
  checkKept,
  writtenOf,
  rowAt,
  RowRefusedError,
  StoreWriteError,
  whyOf,
  type HeldWrite,
} from "dalbo-facts";
import { type FailedWhere, ONE_DATABASE, saysOfOne } from "dalbo-store-interface";
import type { SqliteSchema, SqliteStore } from "./sqliteStore.ts";
import type { SqliteConnection } from "./sqliteFile.ts";
import { tableNameOf } from "#src/tables/sqliteTables.ts";

/**
 * How the SQLite store writes its rows (sqliteStore.ts): each inserted unless its id is held, and a
 * write or a keep held in its transaction until the pair says to keep it (slice-003a2a, Design 2).
 */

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
  const row = { ...fields, id, author };
  const columns = Object.entries(getTableColumns(table));
  const names = sql.join(
    columns.map(([, column]) => sql.identifier(column.name)),
    sql`, `,
  );
  const values = sql.join(
    columns.map(([key, column]) => sql`${column.mapToDriverValue(Reflect.get(row, key) ?? null)}`),
    sql`, `,
  );
  const result = db.run(
    sql`INSERT INTO ${table} (${names}) VALUES (${values}) ON CONFLICT DO NOTHING`,
  );
  return Number(result.changes) > 0;
};

/** A row to insert: its id, worked out before or given, its author, and its fact. */
export interface Inserted<S extends FactSchemas<S>> {
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fact: FactOf<S>;
}

/** Adds each row not held yet, giving the ids it added; one refused is thrown as sqlite's refusal. */
export const inserterOver =
  <S extends FactSchemas<S>>(db: Db, schema: SqliteSchema<S>) =>
  (rows: readonly Inserted<S>[]): FactId[] => {
    const taken = ({ id, author, fact }: Inserted<S>) => {
      const { type, ...rest } = fact;
      try {
        return insert(db, schema.tables[type], id, author, rest);
      } catch (error) {
        const cause = sqliteReason(error);
        const refused = new RowRefusedError(whyOf(cause), rowAt(fact, author), { cause });
        throw new StoreWriteError("sqlite", refused);
      }
    };
    return rows.filter((row) => taken(row)).map(({ id }) => id);
  };

/**
 * A write and a keep, each held until `then` resolves, in the transaction `within` gives: its own,
 * or a savepoint under `exclusive`. Ids are worked out, or the rows checked, before it begins. In a
 * promise, so one held off past `busyMs` rejects rather than throws.
 */
export const heldWrites = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  insertAll: (rows: readonly Inserted<S>[]) => FactId[],
  within: () => <R>(body: () => Promise<R>) => Promise<R>,
  author: Agent | null,
): Pick<SqliteStore<S>, HeldWrite> => {
  const held = (rows: readonly Inserted<S>[], then: () => Promise<void>) =>
    within()(async () => {
      const ids = insertAll(rows);
      await then();
      return ids;
    });
  return {
    writeHeld: (facts, then) =>
      Promise.resolve().then(async () => {
        checkFacts(schema.facts, facts, schema.lists);
        const byId = await withIds(facts, author, schema.idOf);
        const rows = [...byId].map(([id, fact]) => ({ id, author, fact }));
        const ids = await held(rows, then);
        return writtenOf(facts, ids);
      }),
    keepHeld: (rows, then) =>
      Promise.resolve().then(async () => {
        checkKept(schema.facts, rows);
        const ids = await held(rows, then);
        return writtenOf(rows, ids);
      }),
  };
};

/** Each of `gone` deleted from every table: the migration's rewrite's (slice-012c, R8). */
export const removedFrom = <S extends FactSchemas<S>>(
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

/** Whatever failed was its one database (slice-062e). */
export const sqliteFailedWhere: FailedWhere = () => ONE_DATABASE;

/** What it says of its own writes: it keeps no pages, and takes a row of any size. */
export const SQLITE_SAYS = {
  ...saysOfOne({ store: "sqlite", pages: false, failedWhere: sqliteFailedWhere }),
  neverTakes: (): null => null,
};
