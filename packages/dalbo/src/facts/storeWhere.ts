import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { type FilePath, filePathSchema } from "../adapters/ports.ts";

/**
 * Which store a command opened, so a clanker can see it's the one the others use (devalbo,
 * 2026-12-05: "how do different clankers know to use it?"). Every clanker on a machine finds the
 * same folder by itself: the repo's first commit names it. But `DALBO_STORE_DIR` moves it, so two
 * clankers with different settings would write to two stores and never know. `dalbo status` (when
 * it's promoted) shows where its store is, so they can.
 */

/** The folder a store is kept in: `~/.local/share/dalbo/<repo id>`, or wherever it was moved to. */
export const storeFolderSchema = defaultBranded("StoreFolder", z.string().min(1)).schema();
export type StoreFolder = Inferred<typeof storeFolderSchema>;

/** A repo's id: the first 12 hex digits of its first commit, the same in every clone and worktree. */
export const repoIdSchema = defaultBranded(
  "RepoId",
  z.string().regex(/^[0-9a-f]{12}$/u, "a repo id is the first 12 hex digits of its first commit"),
).schema();
export type RepoId = Inferred<typeof repoIdSchema>;

/**
 * The stores' names in their folder, each based on dalbo's own (devalbo, 2026-12-05: "database name
 * should be dalbo-name based"): the SQLite file, the Evolu folder (each author's database and
 * secret, and the group's), the relay's folder, and the folder's own two: its config, which says
 * what stores it holds and at what version, and the lock its writers take (slice-003a2c, Design 1).
 * Defined here once, and constant (devalbo,
 * 2026-12-13: "i'm fine with using constant strings for expected filenames").
 *
 * Evolu's databases are SQLite files too, so the name says whose a file is: `.sqlite` is dalbo's own
 * SQLite store, in the store folder itself; `.db` is Evolu's, and only ever inside
 * `dalbo-db-evolu/` or `dalbo-db-relay/`. Each path's brand takes its own name alone
 * (`SqliteFile`, `EvoluFolder`, `EvoluFile`, `RelayFolder`), so one can't be opened as another.
 */
export const STORE_FILES = {
  sqlite: "dalbo-db.sqlite",
  evolu: "dalbo-db-evolu",
  relay: "dalbo-db-relay",
  config: "dalbo-store.json",
  lock: "dalbo-store.lock",
  filling: "dalbo-store-filling",
  importing: "dalbo-store-importing",
} as const;
export type StoreFile = (typeof STORE_FILES)[keyof typeof STORE_FILES];

/**
 * The JSON store's names under its root, not the store folder (slice-003a3, Design 1 and chosen
 * 7): the logs' folder, the journal and the pages not yet rewritten in it. Constant, as the store
 * folder's are; named as the design names them, the root being the system of record's folder.
 */
export const JSON_STORE_FILES = {
  store: "store",
  journal: "journal.jsonl",
  pagesStale: "pages-stale.jsonl",
} as const;

/** Whether a path's last part is a store's name: what each path's brand checks. */
export const isNamed =
  (name: StoreFile) =>
  (path: string): boolean =>
    path.split(/[\\/]/u).at(-1) === name;

/**
 * The stores a command can open, by the type of the config's entry `DALBO_STORE` names: `parity`,
 * two or three at once (`DevParityStore`), or one alone (slice-002a2, Design 1; slice-003a3, Design
 * 1 and 5).
 */
export const STORE_KINDS = ["sqlite", "evolu", "json", "parity"] as const;
export const storeKindSchema = z.enum(STORE_KINDS);
export type StoreKind = Inferred<typeof storeKindSchema>;

/**
 * Where a command's store is: its folder, and the repo id that named it. The repo id is null only
 * under `TEST_DALBO_STORE_DIR`, where the folder is given and git is never asked.
 */
export const storeWhereSchema = z.strictObject({
  folder: storeFolderSchema,
  repoId: repoIdSchema.nullable(),
});
export type StoreWhere = Inferred<typeof storeWhereSchema>;

/**
 * Where the stores, the pending files and kept outputs are, with no variable set:
 * `~/.local/share/dalbo`. A path by `/`, as every path dalbo keeps is, so it needs no Node.
 */
export const sharedBaseOf = (home: FilePath): FilePath =>
  filePathSchema.parse(`${home.replace(/\/+$/u, "")}/.local/share/dalbo`);
