import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import { z } from "zod";
import {
  repoSchema,
  type DatabaseStore,
  databaseStoreSchema,
  type HeldStore,
  JSONL_FS,
  repoIdSchema,
  STORE_FILES,
  type JsonRoot,
  jsonRootSchema,
} from "dalbo-facts";

/**
 * A store's config, `dalbo-store.json`: what its folder holds, and at what version (slice-003a2c,
 * Design 1; devalbo, 2026-12-13: "file contents config should be backed by a zod schema and parsed
 * in at run time"). The schema is the source; the types are inferred from it, and its JSON Schema
 * is generated from it.
 */

/** An entry's id, what `DALBO_STORE` names: lowercase letters, digits and dashes, a letter first. */
export const storeIdSchema = defaultBranded(
  "StoreId",
  z.string().regex(/^[a-z][a-z0-9-]*$/u, "lowercase letters, digits and dashes, a letter first"),
).schema();
export type StoreId = Inferred<typeof storeIdSchema>;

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
/** A store of the folder's, each kept by itself: any entry but the one that puts them together. */
export type HeldEntry = Exclude<StoreEntry, { readonly type: "parity" }>;
/** One that's kept in the folder itself, so it's backed up before it's changed. */
export type OneStore = Extract<StoreEntry, { readonly type: DatabaseStore }>;

/** Whether an entry is one store, and not several put together. */
export const isHeld = (entry: StoreEntry): entry is HeldEntry => entry.type !== "parity";
/** Whether an entry's store is kept in the folder itself. */
export const isInFolder = (entry: StoreEntry): entry is OneStore =>
  databaseStoreSchema.safeParse(entry.type).success;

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

/** Each store the config names, in its order, but not the entry that puts them together. */
export const heldEntriesOf = ({ stores }: StoreConfig): readonly HeldEntry[] =>
  stores.filter((entry) => isHeld(entry));
/** The entry that puts the stores together; undefined where there's one store. */
export const togetherIn = ({ stores }: StoreConfig): StoreEntry | undefined =>
  stores.find((entry) => !isHeld(entry));
/** The store that keeps its facts in the repo's records folder; undefined where none does. */
export const recordsEntryOf = ({ stores }: StoreConfig): HeldEntry | undefined =>
  stores.filter((entry) => isHeld(entry)).find((entry) => entry.type === JSONL_FS);

/** A type that a config named before it was renamed, and what it's called now (slice-022b, B3): refused as a mistake. */
export const TYPE_RENAMED = {
  before: z.literal("json").value,
  now: JSONL_FS,
  whose: shownWords("the JSON store's"),
};

/** The folder of the repo's that its records are kept in, where a store of its config keeps any there: settings, message boxes and pages (slice-062e, Design 5). */
export const recordsFolderOf = (config: StoreConfig | null): JsonRoot | null =>
  config?.stores.find((entry) => entry.type === JSONL_FS)?.config.root ?? null;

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

/**
 * What `init` is asked to keep, in the order it's offered (slice-003a3, Design 6): the JSON store
 * first (devalbo, 2026-12-13: "The JSON store (Recommended)"), then SQLite or Evolu alone, then the
 * pair (`parity`) or all three (`trio`), for developing dalbo. The config has no `trio` type: its
 * `parity` entry names the three (chosen 3).
 */
export const initStoreSchema = z.enum([JSONL_FS, "sqlite", "evolu", "parity", "trio"]);
export const INIT_STORES = initStoreSchema.options;
/** The one offered first, and shown as the example. */
export const FIRST_OFFERED: InitStore = JSONL_FS;
export type InitStore = Inferred<typeof initStoreSchema>;

/** One of them: the stores it holds, in the config's order, and what a person is told it is. */
interface Offered {
  readonly holds: readonly HeldStore[];
  readonly words: ShownWords;
}
export const INIT_OFFERS: Readonly<Record<InitStore, Offered>> = {
  [JSONL_FS]: {
    holds: [JSONL_FS],
    words: shownWords(
      `${JSONL_FS}: files of JSON lines in the repo's system of record, kept in git (recommended)`,
    ),
  },
  sqlite: { holds: ["sqlite"], words: shownWords("sqlite: one SQLite file") },
  evolu: { holds: ["evolu"], words: shownWords("evolu: Evolu's databases, one an author") },
  parity: {
    holds: ["sqlite", "evolu"],
    words: shownWords("parity: sqlite and evolu, kept equal, for developing dalbo"),
  },
  trio: {
    holds: ["sqlite", "evolu", JSONL_FS],
    words: shownWords("trio: all three, kept equal, for developing dalbo"),
  },
};
/** What several stores put together are called. */
export const togetherWords = (stores: readonly StoreId[]): ShownWords =>
  shownWords(stores.length === 2 ? "pair" : "trio");
/** What `facts import` builds where nobody says: SQLite and Evolu, kept equal (slice-002a2, Design 1). */
export const BUILT_UNLESS_SAID: InitStore = "parity";
/** Whether what's kept is in the repo's records, so its folder is asked for. */
export const keepsRecords = (store: InitStore): boolean =>
  INIT_OFFERS[store].holds.includes(JSONL_FS);

/** A store to be written in a config: at which version, and the records folder where it's kept there. */
interface EntryAsked {
  readonly store: HeldStore;
  readonly version: Migration | undefined;
  readonly root: JsonRoot | null;
}
const keptAs = ({ store, root }: EntryAsked) => {
  if (store === JSONL_FS) return { root };
  return store === "sqlite" ? { file: STORE_FILES.sqlite } : { folder: STORE_FILES.evolu };
};
/** The config that holds these stores, checked: with the entry that puts them together, where there's more than one. */
export const configHolding = (
  repo: StoreConfig["repo"],
  asked: readonly EntryAsked[],
): StoreConfig => {
  const stores = asked.map(({ store }) => store);
  const held = asked.map((each) => ({
    id: each.store,
    type: each.store,
    config: keptAs(each),
    version: each.version,
  }));
  const together = { id: "parity", type: "parity", config: { stores } };
  return storeConfigSchema.parse({
    format: 1,
    repo,
    stores: stores.length > 1 ? [...held, together] : held,
    relay: { folder: STORE_FILES.relay },
  });
};

/** Where the config's JSON Schema is kept, from the package's folder, for an editor or another reader. */
export const CONFIG_JSON_SCHEMA = "schemas/dalbo-store.schema.json";

/**
 * The config's JSON Schema, as written to `CONFIG_JSON_SCHEMA`: generated, never edited, then laid
 * out by the formatter, so the file is held equal to this as JSON, not as text.
 */
export const configJsonSchema = (): unknown => z.toJSONSchema(storeConfigSchema, { io: "input" });
