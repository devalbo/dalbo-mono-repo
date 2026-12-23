import type { EvoluSchema } from "dalbo-store-evolu";
import { versionOneIdOf } from "dalbo-facts";
import type { MigrationsFolder, SqliteSchema } from "dalbo-store-sqlite";
import { V1_EVOLU_TABLES } from "./evoluTables.ts";
import { V1_FACTS, type V1Facts } from "./schemas.ts";
import { V1_SQLITE_TABLES } from "./sqliteTables.ts";

/**
 * Version 1's stores (slice-003a2a, implementation 11, G10): its facts, its tables, and its ids,
 * made without the author. What reads a version-1 store opens it by these; the tests make one so.
 */

/** Version 1's facts as Evolu kept them. */
export const V1_EVOLU: EvoluSchema<V1Facts> = {
  facts: V1_FACTS,
  tables: V1_EVOLU_TABLES,
  idOf: versionOneIdOf,
};

/** Version 1's facts as SQLite kept them, its migrations from `migrations`: its five, or fewer. */
export const v1SqliteOf = (migrations: MigrationsFolder): SqliteSchema<V1Facts> => ({
  facts: V1_FACTS,
  tables: V1_SQLITE_TABLES,
  migrations,
  idOf: versionOneIdOf,
});
