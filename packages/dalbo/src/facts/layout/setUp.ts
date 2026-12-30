import {
  type DatabaseStore,
  databaseStoreSchema,
  type HeldStore,
  type JsonRoot,
  type Repo,
  type RepoId,
} from "dalbo-facts";
import { type ListFound, type Migration, migrationSchema } from "dalbo-store-interface";
import {
  configHolding,
  INIT_OFFERS,
  INIT_STORES,
  type InitStore,
  type StoreConfig,
} from "./config.ts";
import type { StoreSeen } from "./version.ts";

/**
 * What `dalbo init` finds, offers and writes (slice-003a2c, Design 1; implementation, choices 3 and
 * 11). Pure, as the judging is: the making and the writing are `adapters/opening/make.ts`'s.
 */

/** A store in the store folder, which `init` and `import` make, find or leave: SQLite or Evolu. */
export type Kept = DatabaseStore;

/** What's kept, and the records folder a person gave, never a default; null where nothing's kept there. */
export interface Asked {
  readonly store: InitStore;
  readonly root: JsonRoot | null;
}

/**
 * The version of a store that keeps no list, found with no config: version 1's newest migration, since only version
 * 1's dalbo made Evolu with none (Design 1).
 */
export const FOUND_UNLISTED_AT = migrationSchema.parse({
  name: "20261206171733_facts",
  hash: "8551454e4fe7b33f2bacf2620b59de46313cc8b1b66f5c0c790c72c10ba9c3cc",
});

/** A store found in a folder with no config, at the version it reads; one with no list isn't found. */
export interface FoundStore {
  readonly store: Kept;
  readonly at: Migration;
}

/** A store the folder may keep in itself, and what its own list was found to be; null for one that keeps none. */
export interface Listed {
  readonly store: Kept;
  readonly found: ListFound | null;
}

const foundAt = ({ store, found }: Listed, seen: StoreSeen): Migration | undefined => {
  if (found !== null) return found.is === "list" ? found.migrations.at(-1) : undefined;
  return seen[store] === "there" ? FOUND_UNLISTED_AT : undefined;
};

/**
 * The stores found: one that keeps a list by the newest of its own, any other at `FOUND_UNLISTED_AT`. A SQLite file
 * with no list is one whose making was stopped, so it's made again, not found.
 */
export const foundIn = (seen: StoreSeen, lists: readonly Listed[]): readonly FoundStore[] =>
  lists.flatMap((listed) => {
    const at = foundAt(listed, seen);
    return at === undefined ? [] : [{ store: listed.store, at }];
  });

/**
 * What `init` offers to keep: with nothing there, every choice, the JSON store first; with stores
 * there, what's there, and the pair only when both are (M1). A JSON store beside stores already
 * there is added by hand, then filled by `facts copy` (slice-003a3, Design 6), or named by `--store`.
 */
export const offersFor = (found: readonly FoundStore[]): readonly InitStore[] => {
  if (found.length === 0) return INIT_STORES;
  const there = new Set<HeldStore>(found.map(({ store }) => store));
  return INIT_STORES.filter((offer) => INIT_OFFERS[offer].holds.every((store) => there.has(store)));
};

/** What `init` does on a folder with no config: what it makes, what it leaves, and the config. */
export interface SetUp {
  /** The stores it makes in the store folder; the JSON store, under its root, is the config's. */
  readonly make: readonly Kept[];
  readonly left: readonly Kept[];
  readonly config: StoreConfig;
}

/** The stores `asked` keeps in the store folder: the pair's both, and the trio's. */
export const keptBy = (asked: InitStore): readonly Kept[] =>
  INIT_OFFERS[asked].holds.flatMap((store) => {
    const kept = databaseStoreSchema.safeParse(store);
    return kept.success ? [kept.data] : [];
  });

/**
 * The set-up: each store kept at the version found, or made whole at the newest this dalbo knows; a
 * store found and not kept left as it is; the records folder where one is given; the entry that puts
 * them together for the pair or the trio (Design 1).
 */
export const setUpFor = (
  found: readonly FoundStore[],
  { store: asked, root }: Asked,
  known: readonly Migration[],
  repo: { readonly id: RepoId; readonly name: Repo } | null,
): SetUp => {
  const kept = keptBy(asked);
  const versionOf = (store: HeldStore): Migration | undefined =>
    found.find((each) => each.store === store)?.at ?? known.at(-1);
  const held = INIT_OFFERS[asked].holds.map((store) => ({
    store,
    root,
    version: versionOf(store),
  }));
  return {
    make: kept.filter((store) => !found.some((each) => each.store === store)),
    left: found.map((each) => each.store).filter((store) => !kept.includes(store)),
    config: configHolding(repo, held),
  };
};
