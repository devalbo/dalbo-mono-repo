import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { type JsonRoot, jsonRootSchema } from "dalbo-store-json";
import { repoSchema, type HeldStore, JSONL_FS, repoIdSchema, STORE_FILES } from "dalbo-facts";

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

/** A migration is known by its name and its hash, both (Design 1). */
export const migrationSchema = z.strictObject({
  name: migrationNameSchema,
  hash: migrationHashSchema,
});
export type Migration = Inferred<typeof migrationSchema>;

export const storeEntrySchema = z.discriminatedUnion("type", [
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
    type: z.literal(JSONL_FS),
    // the system of record's folder, absolute, on this machine; never a default (slice-003a3, Design 1)
    config: z.strictObject({ root: jsonRootSchema }),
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
const refinements: readonly ((stores: Stores) => ShownWords | null)[] = [
  (stores) => {
    const ids = stores.map((entry) => entry.id);
    const twice = ids.filter((id, at) => ids.indexOf(id) !== at);
    return twice.length === 0
      ? null
      : shownWords(`an id is given once: ${[...new Set(twice)].join(", ")}`);
  },
  (stores) => {
    const types = stores.map((entry) => entry.type);
    const twice = types.filter((type, at) => types.indexOf(type) !== at);
    return twice.length === 0 ? null : shownWords(`one entry of each type at most: ${twice[0]}`);
  },
  (stores) =>
    stores.some((entry) => entry.type !== "parity")
      ? null
      : shownWords("one store at least: there's no store"),
  (stores) =>
    stores.filter((entry) => entry.type !== "parity").length >= 2 &&
    !stores.some((entry) => entry.type === "parity")
      ? shownWords("two stores or three only with a parity entry")
      : null,
  (stores) => {
    const parity = stores.find((entry) => entry.type === "parity");
    if (parity === undefined) return null;
    const types = parity.config.stores.map((id) => stores.find((entry) => entry.id === id)?.type);
    const each = new Set(types);
    if (
      types.length < 2 ||
      each.size !== types.length ||
      each.has(undefined) ||
      each.has("parity")
    ) {
      return shownWords(
        "the parity entry names two or three stores by their ids, one of each type",
      );
    }
    // a store left out would take no write, and never be compared (slice-003a3, part 5)
    const out = stores.find((entry) => !each.has(entry.type) && entry.type !== "parity");
    return out === undefined
      ? null
      : shownWords(`the parity entry names every store there is: not ${out.id}`);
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

/** The JSON store's root, as the config's `jsonl-fs` entry names it; null with none (slice-003a3, chosen 9). */
export const jsonRootOf = (config: StoreConfig): JsonRoot | null =>
  config.stores.find((entry) => entry.type === JSONL_FS)?.config.root ?? null;

/**
 * The stores the config's facts are in: those its parity entry names, or the one there is. Asked
 * of the entry, never of "every store there is", which is a refinement's to hold and may be
 * loosened (cl-albo1 msg 297: a store kept for something else, one day, isn't in parity).
 */
export const storesHeldBy = ({ stores }: StoreConfig): readonly HeldStore[] => {
  const named = stores.find((entry) => entry.type === "parity")?.config.stores;
  return stores.flatMap((entry) =>
    entry.type !== "parity" && (named === undefined || named.includes(entry.id))
      ? [entry.type]
      : [],
  );
};

/** Where the config's JSON Schema is kept, from the package's folder, for an editor or another reader. */
export const CONFIG_JSON_SCHEMA = "schemas/dalbo-store.schema.json";

/**
 * The config's JSON Schema, as written to `CONFIG_JSON_SCHEMA`: generated, never edited, then laid
 * out by the formatter, so the file is held equal to this as JSON, not as text.
 */
export const configJsonSchema = (): unknown => z.toJSONSchema(storeConfigSchema, { io: "input" });

/**
 * `config` with `entry` added, and its id in the parity entry's list (slice-003a3, Design 6 and
 * 11): the edit a person makes by hand to add a store, as one function, checked by the schema, so
 * a step does it the same way, and the command to come calls it. With no parity entry, one is made
 * over the stores there and the one added.
 */
export const withStoreAdded = (config: StoreConfig, entry: StoreEntry): StoreConfig => {
  const held = config.stores.filter((each) => each.type !== "parity");
  const parity = config.stores.find((each) => each.type === "parity");
  const over = [...(parity?.config.stores ?? held.map(({ id }) => id)), entry.id];
  const id = parity?.id ?? storeIdSchema.parse("parity");
  const stores = [...held, entry, { id, type: "parity", config: { stores: over } }];
  return storeConfigSchema.parse({ ...config, stores });
};
