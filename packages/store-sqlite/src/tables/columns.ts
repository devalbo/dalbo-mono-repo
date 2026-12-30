import { type SQL, sql } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";
import type { EnumLiteral, FieldKind } from "dalbo-facts";

/**
 * The CHECKs the SQLite tables put on their columns: Drizzle has no STRICT tables, so each
 * column's rule is a CHECK, and SQLite itself refuses a row the fact's schema would.
 */

/** Text that isn't empty. */
export const isText = (column: SQLiteColumn): SQL =>
  sql`typeof(${column}) = 'text' AND length(${column}) > 0`;

/** Null, or what `rule` allows. */
export const orNull = (column: SQLiteColumn, rule: SQL): SQL => sql`${column} IS NULL OR (${rule})`;

/** One of an enum's values. */
export const oneOf = (column: SQLiteColumn, values: readonly EnumLiteral[]): SQL =>
  sql`${column} IN (${sql.raw(values.map((value) => `'${value}'`).join(", "))})`;

/** A whole number, at least `minimum`. */
export const isInteger = (
  column: SQLiteColumn,
  { minimum }: Extract<FieldKind, { readonly type: "integer" }>,
): SQL => sql`typeof(${column}) = 'integer' AND ${column} >= ${sql.raw(String(minimum))}`;

/** Yes or no, as 1 or 0. */
export const isBoolean = (column: SQLiteColumn): SQL =>
  sql`typeof(${column}) = 'integer' AND ${column} IN (0, 1)`;
