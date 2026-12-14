import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Repo } from "../sliceSchema.ts";
import type { RepoId } from "../storeWhere.ts";
import { STORE_FILES } from "../storeWhere.ts";
import type { Migration, StoreConfig, StoreType } from "./config.ts";
import { migrationSchema, storeConfigSchema } from "./config.ts";
import type { StoreSeen } from "./version.ts";

/**
 * What `dalbo init` finds, offers and writes (slice-003a2c, Design 1; implementation, choices 3 and
 * 11). Pure, as the judging is: the making and the writing are `make.ts`'s.
 */

/** A store `init` and `import` make, find or leave: SQLite or Evolu (the JSON store's, slice-003a3's part 7). */
export type Kept = "sqlite" | "evolu";

/** What `init` and `import` are asked to keep: one of those, or the pair. */
export const BUILT_KINDS = ["sqlite", "evolu", "parity"] as const satisfies readonly StoreType[];
export const builtKindSchema = z.enum(BUILT_KINDS);
export type Built = Inferred<typeof builtKindSchema>;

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
export const foundIn = (seen: StoreSeen): readonly FoundStore[] => {
  const found: FoundStore[] = [];
  const newest =
    typeof seen.sqlite === "object" && "migrations" in seen.sqlite
      ? seen.sqlite.migrations.at(-1)
      : undefined;
  if (newest !== undefined) found.push({ store: "sqlite", at: newest });
  if (seen.evolu === "there") found.push({ store: "evolu", at: EVOLU_FOUND_AT });
  return found;
};

/**
 * What `init` offers to keep: with nothing there, each store and the pair; with stores there,
 * what's there, and the pair only when both are (M1). Picking none: the JSON store will settle which
 * is the normal one (slice-003a3).
 */
export const offersFor = (found: readonly FoundStore[]): readonly Built[] => {
  if (found.length === 0) return ["sqlite", "evolu", "parity"];
  return found.length === 2 ? ["sqlite", "evolu", "parity"] : found.map((each) => each.store);
};

/** What `init` does on a folder with no config: what it makes, what it leaves, and the config. */
export interface SetUp {
  readonly make: readonly Kept[];
  readonly left: readonly Kept[];
  readonly config: StoreConfig;
}

/** The stores `asked` keeps: the pair's both. */
export const keptBy = (asked: Built): readonly Kept[] =>
  asked === "parity" ? ["sqlite", "evolu"] : [asked];

const ENTRY_CONFIG = {
  sqlite: { file: STORE_FILES.sqlite },
  evolu: { folder: STORE_FILES.evolu },
} as const satisfies Record<Kept, unknown>;

/**
 * The set-up: each store kept at the version found, or made whole at the newest this dalbo knows; a
 * store found and not kept left as it is; the `parity` entry for the pair (Design 1).
 */
export const setUpFor = (
  found: readonly FoundStore[],
  asked: Built,
  known: readonly Migration[],
  repo: { readonly id: RepoId; readonly name: Repo } | null,
): SetUp => {
  const kept = keptBy(asked);
  const atOf = (store: Kept): Migration | undefined =>
    found.find((each) => each.store === store)?.at ?? known.at(-1);
  const entries: unknown[] = kept.map((store) => ({
    id: store,
    type: store,
    config: ENTRY_CONFIG[store],
    version: atOf(store),
  }));
  if (asked === "parity") {
    entries.push({ id: "parity", type: "parity", config: { stores: ["sqlite", "evolu"] } });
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
