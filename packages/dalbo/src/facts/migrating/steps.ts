import { migrationNameSchema } from "dalbo-store-interface";

/** The migrations that did more than add to a store. */

/** The one that a store has to have to be brought up by this dalbo: version 1's rows were rebuilt by it (slice-003a2a), and slice-062h took that out. */
export const FIRST_BROUGHT_UP = migrationNameSchema.parse("20261214020800_facts");

/** The migration that rewrites the old sliks' rows into the new schema (slice-012c, R8). */
export const REWRITES = migrationNameSchema.parse("20261220162356_facts");
