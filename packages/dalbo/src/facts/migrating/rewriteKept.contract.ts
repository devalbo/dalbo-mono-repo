import type { Inferred } from "dalbo-brands";
import {
  agentSchema,
  blobSchema,
  type DatabaseStore,
  databaseStoreSchema,
  factIdSchema,
  factTypeNameSchema,
  fieldNameSchema,
} from "dalbo-facts";
import { migrationNameSchema } from "dalbo-store-interface";
import { z } from "zod";

/**
 * slice-062b: what a rewrite of old rows was worked out from, kept while it's done. By cl-albo1, 2026-12-28. In
 * `packages/dalbo/src/facts/migrating/`. **`facts migrate` alone writes it and reads it,** in the store's folder, under the folder's lock: whole, by a rename,
 * before any row is changed; taken away once the config is written. One that's there was left by a run that stopped, and is looked for before the store's version is judged.
 *
 * What a rewrite makes comes of these alone, ids and times too, so the same file gives the same rows, whichever have been deleted since.
 */
/** Its name in the store's folder: one a store, since SQLite's and Evolu's are in one folder and each is migrated by itself. */
export const REWRITE_KEPT_FILES = {
  sqlite: "dalbo-store-rewriting-sqlite.json",
  evolu: "dalbo-store-rewriting-evolu.json",
} as const satisfies {
  readonly [S in DatabaseStore]: `dalbo-store-rewriting-${S}.json`;
};

export const oldRowKeptSchema = z.strictObject({
  type: factTypeNameSchema,
  id: factIdSchema,
  author: agentSchema.nullable(),
  fields: z.record(fieldNameSchema, z.json()),
});

export const rewriteKeptSchema = z.strictObject({
  format: z.literal(1),
  store: databaseStoreSchema,
  /** The run that stopped's, and not whoever runs it again: the `migrated` labels are theirs. */
  runner: agentSchema,
  migration: migrationNameSchema,
  labelsBlob: blobSchema,
  /** Every row the store held, with those of a stopped run's file, each once by its id. Not the old ones alone: a new id goes into each row that names an old one. */
  rows: z.array(oldRowKeptSchema).min(1),
});
export type RewriteKept = Inferred<typeof rewriteKeptSchema>;
