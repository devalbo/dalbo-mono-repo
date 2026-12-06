import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { type SQL, sql } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";
import { z } from "zod";

/**
 * The CHECKs the SQLite tables put on their columns: Drizzle has no STRICT tables, so each
 * column's rule is a CHECK, and SQLite itself refuses a row the fact's schema would.
 */

/**
 * One of an enum's values, written into a CHECK as an SQL literal: lowercase letters, digits and
 * dashes only, so nothing in it can end the literal.
 */
export const enumLiteralSchema = defaultBranded(
  "EnumLiteral",
  z.string().regex(/^[a-z0-9-]+$/u, "an enum value is lowercase letters, digits and dashes"),
).schema();
export type EnumLiteral = Inferred<typeof enumLiteralSchema>;

/** Text that isn't empty. */
export const isText = (column: SQLiteColumn): SQL =>
  sql`typeof(${column}) = 'text' AND length(${column}) > 0`;

/** Null, or what `rule` allows. */
export const orNull = (column: SQLiteColumn, rule: SQL): SQL => sql`${column} IS NULL OR (${rule})`;

/** One of an enum's values. */
export const oneOf = (column: SQLiteColumn, values: readonly EnumLiteral[]): SQL =>
  sql`${column} IN (${sql.raw(values.map((value) => `'${value}'`).join(", "))})`;
