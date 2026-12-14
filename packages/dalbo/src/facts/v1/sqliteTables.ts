import { factTypeNameSchema } from "../schema.ts";
import { sqliteTableOf, type SqliteTables } from "../sqliteTables.ts";
import { V1_FACTS, type V1Facts } from "./schemas.ts";

/**
 * Version 1's SQLite tables (slice-003a2a, implementation 11), frozen: what its five migrations
 * made, `src/facts/migrations`' first five, a test holding them to it.
 */

export const slice = sqliteTableOf(factTypeNameSchema.parse("slice"), V1_FACTS.slice);
export const sliceUpdate = sqliteTableOf(
  factTypeNameSchema.parse("sliceUpdate"),
  V1_FACTS.sliceUpdate,
);
export const sliceStarted = sqliteTableOf(
  factTypeNameSchema.parse("sliceStarted"),
  V1_FACTS.sliceStarted,
);

/** Version 1's tables, each fact type's. */
export const V1_SQLITE_TABLES = {
  slice,
  sliceUpdate,
  sliceStarted,
} as const satisfies SqliteTables<V1Facts>;
