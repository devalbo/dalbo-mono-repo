import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { repoSchema } from "../sliceSchema.ts";
import { repoIdSchema, STORE_FILES } from "../storeWhere.ts";

/**
 * A store's config, `dalbo-store.json`: what its folder holds, and at what version (slice-003a2c,
 * Design 1; devalbo, 2026-12-13: "file contents config should be backed by a zod schema and parsed
 * in at run time"). The schema is the source; the types are inferred from it, and its JSON Schema
 * is generated from it.
 */

export const CONFIG_FILE = STORE_FILES.config;

/** An entry's id, what `DALBO_STORE` names: lowercase letters, digits and dashes, a letter first. */
export const storeIdSchema = defaultBranded(
  "StoreId",
  z.string().regex(/^[a-z][a-z0-9-]*$/u, "lowercase letters, digits and dashes, a letter first"),
).schema();
export type StoreId = Inferred<typeof storeIdSchema>;

/** A migration's name, as drizzle names its folder: `20261206171733_facts`. */
export const migrationNameSchema = defaultBranded(
  "MigrationName",
  z.string().regex(/^\d{14}_[a-z0-9_]+$/u, "a migration's folder name, as 20261206171733_facts"),
).schema();
export type MigrationName = Inferred<typeof migrationNameSchema>;

/** A migration's hash: the SHA-256 of its `migration.sql`, as drizzle records it. */
export const migrationHashSchema = defaultBranded(
  "MigrationHash",
  z.string().regex(/^[0-9a-f]{64}$/u, "64 lowercase hex digits"),
).schema();
export type MigrationHash = Inferred<typeof migrationHashSchema>;

/** A migration is known by its name and its hash, both (Design 1). */
export const migrationSchema = z.strictObject({
  name: migrationNameSchema,
  hash: migrationHashSchema,
});
export type Migration = Inferred<typeof migrationSchema>;

export const STORE_TYPES = ["sqlite", "evolu", "parity"] as const;
export type StoreType = (typeof STORE_TYPES)[number];
export const storeTypeSchema = z.enum(STORE_TYPES);

const storeEntrySchema = z.discriminatedUnion("type", [
  z.strictObject({
    id: storeIdSchema,
    type: z.literal("sqlite"),
    config: z.strictObject({ file: z.literal(STORE_FILES.sqlite) }),
    // dalbo's newest migration when the store was set up or last brought up to date
    version: migrationSchema,
  }),
  z.strictObject({
    id: storeIdSchema,
    type: z.literal("evolu"),
    config: z.strictObject({ folder: z.literal(STORE_FILES.evolu) }),
    version: migrationSchema,
  }),
  z.strictObject({
    id: storeIdSchema,
    type: z.literal("parity"),
    config: z.strictObject({ stores: z.array(storeIdSchema) }),
  }),
]);
export type StoreEntry = Inferred<typeof storeEntrySchema>;

type Stores = readonly StoreEntry[];

/** Each refinement, in words: what's wrong, or null. */
const refinements: readonly ((stores: Stores) => string | null)[] = [
  (stores) => {
    const ids = stores.map((entry) => entry.id);
    const twice = ids.filter((id, at) => ids.indexOf(id) !== at);
    return twice.length === 0 ? null : `an id is given once: ${[...new Set(twice)].join(", ")}`;
  },
  (stores) => {
    const types = stores.map((entry) => entry.type);
    const twice = types.filter((type, at) => types.indexOf(type) !== at);
    return twice.length === 0 ? null : `one entry of each type at most: ${twice[0]}`;
  },
  (stores) =>
    stores.some((entry) => entry.type !== "parity")
      ? null
      : "one sqlite or evolu entry at least: there's no store",
  (stores) =>
    stores.filter((entry) => entry.type !== "parity").length === 2 &&
    !stores.some((entry) => entry.type === "parity")
      ? "two stores only with a parity entry"
      : null,
  (stores) => {
    const parity = stores.find((entry) => entry.type === "parity");
    if (parity === undefined) return null;
    const named = parity.config.stores.map((id) => stores.find((entry) => entry.id === id));
    const types = named.map((entry) => entry?.type);
    return types.length === 2 && types.includes("sqlite") && types.includes("evolu")
      ? null
      : "the parity entry names one sqlite and one evolu entry by their ids";
  },
];

export const storeConfigSchema = z.strictObject({
  format: z.literal(1),
  // null under TEST_DALBO_STORE_DIR, where git isn't asked for the repo's id
  repo: z.strictObject({ id: repoIdSchema, name: repoSchema }).nullable(),
  stores: z.array(storeEntrySchema).superRefine((stores, ctx) => {
    for (const refine of refinements) {
      const wrong = refine(stores);
      if (wrong !== null) ctx.addIssue({ code: "custom", message: wrong });
    }
  }),
  relay: z.strictObject({ folder: z.literal(STORE_FILES.relay) }),
});
export type StoreConfig = Inferred<typeof storeConfigSchema>;

/** Where the config's JSON Schema is kept, from the package's folder, for an editor or another reader. */
export const CONFIG_JSON_SCHEMA = "schemas/dalbo-store.schema.json";

/**
 * The config's JSON Schema, as written to `CONFIG_JSON_SCHEMA`: generated, never edited, then laid
 * out by the formatter, so the file is held equal to this as JSON, not as text.
 */
export const configJsonSchema = (): unknown => z.toJSONSchema(storeConfigSchema, { io: "input" });
