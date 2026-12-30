import { factTypeNameSchema } from "dalbo-facts";
import { versionOneIdOf } from "dalbo-facts/shared-test";
import {
  type MigrationsFolder,
  type SqliteSchema,
  sqliteTableOf,
  type SqliteTables,
} from "dalbo-store-sqlite";
import { V1_FACTS, type V1Facts } from "./v1Schemas.ts";

/**
 * Version 1's SQLite store, for the tests, which make one (slice-003a2a, implementation 11; here since slice-062a): its tables,
 * frozen, what its five migrations made, a test holding them to it.
 */

export const V1_SQLITE_TABLES: SqliteTables<V1Facts> = {
  slice: sqliteTableOf(factTypeNameSchema.parse("slice"), V1_FACTS.slice),
  sliceUpdate: sqliteTableOf(factTypeNameSchema.parse("sliceUpdate"), V1_FACTS.sliceUpdate),
  sliceStarted: sqliteTableOf(factTypeNameSchema.parse("sliceStarted"), V1_FACTS.sliceStarted),
};

/** Version 1's facts as SQLite kept them, its migrations from `migrations`: its five, or fewer. */
export const v1SqliteOf = (migrations: MigrationsFolder): SqliteSchema<V1Facts> => ({
  facts: V1_FACTS,
  tables: V1_SQLITE_TABLES,
  migrations,
  idOf: versionOneIdOf,
});
