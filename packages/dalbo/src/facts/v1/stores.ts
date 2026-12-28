import type { EvoluSchema } from "dalbo-store-evolu";
import { versionOneIdOf } from "dalbo-facts";
import { V1_EVOLU_TABLES } from "./evoluTables.ts";
import { V1_FACTS, type V1Facts } from "./schemas.ts";

/**
 * Version 1's Evolu store (slice-003a2a, implementation 11, G10): its facts, its tables, and its ids,
 * made without the author. What reads one opens it by these; the tests make one so. SQLite's rows are
 * read as they were written, by version 1's kinds alone (slice-062a).
 */

/** Version 1's facts as Evolu kept them. */
export const V1_EVOLU: EvoluSchema<V1Facts> = {
  facts: V1_FACTS,
  tables: V1_EVOLU_TABLES,
  idOf: versionOneIdOf,
};
