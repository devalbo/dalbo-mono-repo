import type { Inferred } from "dalbo-brands";
import { agentSchema, blobSchema, heldStoreSchema, timestampSchema } from "dalbo-facts";
import { migrationNameSchema } from "dalbo-store-interface";
import { z } from "zod";
import { oldRowKeptSchema } from "#src/facts/migrating/rewriteKept.contract.ts";

/**
 * slice-062f's third part: what a run of `facts migrate` brings every store to, kept while it's done. By cl-albo1, 2026-12-29. In `packages/dalbo/src/facts/migrating/`, in place of slice-062b's, one a store, which are still read where an
 * older dalbo's stopped run left them.
 *
 * **Written whole, by a rename, before any store is changed, and always,** though no row is old; taken away last of all. So one that's there says that a run stopped. What the stores are to hold comes of this file, ids and
 * times too: whoever runs it again, and however far each store had got, ends with the same rows. **A run that goes on reads the stores again first,** and adds each row that the file neither has nor makes: one written to a
 * single store since. Then it's kept whole again, before any store is changed.
 */
export const MIGRATE_KEPT_FILE = "dalbo-store-migrating.json";

/** A row as it was found, and where, by the run that first found it: `in` never changes after. It says what was filled, and decides nothing. */
export const rowFoundSchema = z.strictObject({
  row: oldRowKeptSchema,
  in: z
    .array(heldStoreSchema)
    .min(1)
    .refine((all) => new Set(all).size === all.length, { error: "a store is there twice" }),
});
export type RowFound = Inferred<typeof rowFoundSchema>;

export const migrateKeptSchema = z.strictObject({
  format: z.literal(1),
  /** When the run that stopped began: what's said by whoever finishes it. */
  at: timestampSchema,
  /** Whose the `migrated` labels are, where a row has none yet: the run's that began this file, and not whoever's runs it again. A file for other versions than this run's gives no runner. */
  runner: agentSchema,
  migration: migrationNameSchema,
  labelsBlob: blobSchema,
  /** What each store is being brought to. **Every store there already: that run had finished,** and the file goes with nothing said. Never told by `migration`, which is the rewrite's own and the same each time. */
  to: z
    .array(z.strictObject({ store: heldStoreSchema, version: migrationNameSchema }))
    .min(1)
    .refine((all) => new Set(all.map(({ store }) => store)).size === all.length, {
      error: "a store is there twice",
    }),
  /** The stores that weren't there as it began: to be made and filled. */
  lost: z.array(heldStoreSchema),
  /** Every row of every store that was, each once by its id. Empty for stores with nothing in them. */
  rows: z.array(rowFoundSchema),
});
export type MigrateKept = Inferred<typeof migrateKeptSchema>;
