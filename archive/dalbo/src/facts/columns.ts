import { type SQL, sql } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

/**
 * The CHECKs the SQLite tables put on their columns: Drizzle has no STRICT tables, so each
 * column's type is a CHECK, and SQLite itself refuses a row the fact's schema would.
 */
export const isText = (column: SQLiteColumn): SQL =>
  sql`typeof(${column}) = 'text' AND length(${column}) > 0`;
export const isCount = (column: SQLiteColumn): SQL =>
  sql`typeof(${column}) = 'integer' AND ${column} >= 0`;
export const orNull = (column: SQLiteColumn, rule: SQL): SQL => sql`${column} IS NULL OR (${rule})`;
/** A column in a fixed set; the values are dalbo's own enums, written into the DDL as literals. */
export const oneOf = (column: SQLiteColumn, values: readonly string[]): SQL =>
  sql`${column} IN (${sql.raw(values.map((value) => `'${value}'`).join(", "))})`;
export const allText = (columns: readonly SQLiteColumn[]): SQL =>
  sql.join(
    columns.map((column) => isText(column)),
    sql` AND `,
  );

/** A nullable text column: null, or text that isn't empty. */
export const textOrNull = (column: SQLiteColumn): SQL => orNull(column, isText(column));
/** A nullable enum column: null, or one of the values. */
export const oneOfOrNull = (column: SQLiteColumn, values: readonly string[]): SQL =>
  orNull(column, oneOf(column, values));
