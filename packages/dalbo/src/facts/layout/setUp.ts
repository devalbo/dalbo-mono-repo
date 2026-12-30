import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type Repo,
  type HeldStore,
  JSONL_FS,
  type RepoId,
  STORE_FILES,
  storeTypeSchema,
  type DatabaseStore,
  type JsonRoot,
} from "dalbo-facts";
import { type ListFound, type Migration, migrationSchema } from "dalbo-store-interface";
import { type StoreConfig, storeConfigSchema } from "./config.ts";
import type { StoreSeen } from "./version.ts";

/**
 * What `dalbo init` finds, offers and writes (slice-003a2c, Design 1; implementation, choices 3 and
 * 11). Pure, as the judging is: the making and the writing are `make.ts`'s.
 */

/** A store in the store folder, which `init` and `import` make, find or leave: SQLite or Evolu. */
export type Kept = DatabaseStore;

/** What `import` is asked to build: one of those, or the pair. */
export const builtKindSchema = storeTypeSchema.extract(["sqlite", "evolu", "parity"]);
export type Built = Inferred<typeof builtKindSchema>;

/**
 * What `init` is asked to keep, in the order it's offered (slice-003a3, Design 6): the JSON store
 * first (devalbo, 2026-12-13: "The JSON store (Recommended)"), then SQLite or Evolu alone, then the
 * pair (`parity`) or all three (`trio`), for developing dalbo. The config has no `trio` type: its
 * `parity` entry names the three (chosen 3).
 */
export const INIT_STORES = [JSONL_FS, "sqlite", "evolu", "parity", "trio"] as const;
export const initStoreSchema = z.enum(INIT_STORES);
export type InitStore = Inferred<typeof initStoreSchema>;

/** What's kept, and, where the JSON store is among it, the root a person gave: never a default. */
export type Asked =
  | { readonly store: Built }
  | { readonly store: typeof JSONL_FS | "trio"; readonly root: JsonRoot };

/**
 * Evolu's version when it's found with no config: version 1's newest migration, since only version
 * 1's dalbo made Evolu with none, and Evolu keeps no list of its own (Design 1).
 */
export const EVOLU_FOUND_AT = migrationSchema.parse({
  name: "20261206171733_facts",
  hash: "8551454e4fe7b33f2bacf2620b59de46313cc8b1b66f5c0c790c72c10ba9c3cc",
});

/** A store found in a folder with no config, at the version it reads; one with no list isn't found. */
export interface FoundStore {
  readonly store: Kept;
  readonly at: Migration;
}

/**
 * The stores found: SQLite by the newest of its own list, Evolu at `EVOLU_FOUND_AT`. A SQLite file
 * with no list is one whose making was stopped, so it's made again, not found.
 */
export const foundIn = (seen: StoreSeen, sqlite: ListFound): readonly FoundStore[] => {
  const found: FoundStore[] = [];
  const newest = sqlite.is === "list" ? sqlite.migrations.at(-1) : undefined;
  if (newest !== undefined) found.push({ store: "sqlite", at: newest });
  if (seen.evolu === "there") found.push({ store: "evolu", at: EVOLU_FOUND_AT });
  return found;
};

/**
 * What `init` offers to keep: with nothing there, every choice, the JSON store first; with stores
 * there, what's there, and the pair only when both are (M1). A JSON store beside stores already
 * there is added by hand, then filled by `facts copy` (slice-003a3, Design 6), or named by `--store`.
 */
export const offersFor = (found: readonly FoundStore[]): readonly InitStore[] => {
  if (found.length === 0) return INIT_STORES;
  return found.length === 2 ? ["sqlite", "evolu", "parity"] : found.map((each) => each.store);
};

/** What `init` does on a folder with no config: what it makes, what it leaves, and the config. */
export interface SetUp {
  /** The stores it makes in the store folder; the JSON store, under its root, is the config's. */
  readonly make: readonly Kept[];
  readonly left: readonly Kept[];
  readonly config: StoreConfig;
}

const KEPT: Readonly<Record<InitStore, readonly Kept[]>> = {
  [JSONL_FS]: [],
  sqlite: ["sqlite"],
  evolu: ["evolu"],
  parity: ["sqlite", "evolu"],
  trio: ["sqlite", "evolu"],
};

/** The stores `asked` keeps in the store folder: the pair's both, and the trio's. */
export const keptBy = (asked: InitStore): readonly Kept[] => KEPT[asked];

/** Where each is, in its entry. */
interface EntryConfigs {
  readonly sqlite: Readonly<Record<"file", typeof STORE_FILES.sqlite>>;
  readonly evolu: Readonly<Record<"folder", typeof STORE_FILES.evolu>>;
}
const ENTRY_CONFIG: EntryConfigs = {
  sqlite: { file: STORE_FILES.sqlite },
  evolu: { folder: STORE_FILES.evolu },
};

/**
 * The set-up: each store kept at the version found, or made whole at the newest this dalbo knows; a
 * store found and not kept left as it is; the JSON store's entry where a root is given; the `parity`
 * entry for the pair or the trio (Design 1).
 */
export const setUpFor = (
  found: readonly FoundStore[],
  asked: Asked,
  known: readonly Migration[],
  repo: { readonly id: RepoId; readonly name: Repo } | null,
): SetUp => {
  const kept = keptBy(asked.store);
  const newest = known.at(-1);
  const atOf = (store: Kept): Migration | undefined =>
    found.find((each) => each.store === store)?.at ?? newest;
  const held: { readonly id: HeldStore }[] = kept.map((store) => ({
    id: store,
    type: store,
    config: ENTRY_CONFIG[store],
    version: atOf(store),
  }));
  if ("root" in asked) {
    const json = {
      id: JSONL_FS,
      type: JSONL_FS,
      config: { root: asked.root },
      version: newest,
    } as const;
    held.push(json);
  }
  const entries: unknown[] = [...held];
  if (held.length > 1) {
    const stores = held.map(({ id }) => id);
    entries.push({ id: "parity", type: "parity", config: { stores } });
  }
  return {
    make: kept.filter((store) => !found.some((each) => each.store === store)),
    left: found.map((each) => each.store).filter((store) => !kept.includes(store)),
    config: storeConfigSchema.parse({
      format: 1,
      repo,
      stores: entries,
      relay: { folder: STORE_FILES.relay },
    }),
  };
};
