import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type FilePath, filePathSchema } from "#src/basics/paths.ts";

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
const storeFileSchema = z.enum({
  sqlite: "dalbo-db.sqlite",
  evolu: "dalbo-db-evolu",
  relay: "dalbo-db-relay",
  config: "dalbo-store.json",
  lock: "dalbo-store.lock",
  /** Whoever writes the JSON store's pages has it, one at a time (slice-033c, Design 13a). */
  pagesLock: "dalbo-pages.lock",
  filling: "dalbo-store-filling",
  importing: "dalbo-store-importing",
  /** The last right `config.json`, kept by dalbo (slice-043). */
  configBackup: "dalbo-config.backup.json",
});
export const STORE_FILES = storeFileSchema.enum;
export type StoreFile = Inferred<typeof storeFileSchema>;

/**
 * The JSON store's names under its root, not the store folder (slice-003a3, Design 1 and chosen
 * 7): the logs' folder, the journal and the pages not yet rewritten in it. Constant, as the store
 * folder's are; named as the design names them, the root being the system of record's folder.
 */
export const JSON_STORE_FILES = z.enum({
  store: "store",
  journal: "journal.jsonl",
  pagesStale: "pages-stale.jsonl",
  /** What each write left to be put on pages, a file each (slice-033c, Design 13a). */
  pagesToWrite: "pages-to-write",
}).enum;

/** The JSON store's root: the system of record's folder, absolute, never a default (slice-003a3, Design 1). */
export const jsonRootSchema = defaultBranded(
  "JsonRoot",
  z.string().regex(/^\/./u, "an absolute path, as /…/docs/dalbo/system-of-record"),
).schema();
export type JsonRoot = Inferred<typeof jsonRootSchema>;

/** The logs' folder, `<root>/store`. */
export const jsonLogsAt = (root: JsonRoot): FilePath =>
  filePathSchema.parse(`${root}/${JSON_STORE_FILES.store}`);

/** A path as it's given, before a brand takes it. */
type GivenPath = z.input<typeof filePathSchema>;

/** Whether a path's last part is a store's name: what each path's brand checks. */
export const isNamed =
  (name: StoreFile) =>
  (path: GivenPath): boolean =>
    path.split(/[\\/]/u).at(-1) === name;

/**
 * The JSON store's type, and its id in a config `dalbo init` writes: named here alone, so the name
 * it's known by is one string (slice-022b; devalbo, 2026-12-16: "jsonl-fs should be declared in one
 * place as a constant").
 */
export const JSONL_FS = z.literal("jsonl-fs").value;

/**
 * How a store is made, the type of its entry in the config: the one list of them (devalbo,
 * 2026-12-14: "we should not have a generic store type but a literal type call StoreType").
 * `parity` is over two or three others at once (`DevParityStore`, slice-003a3, Design 5); a command
 * opens it, or one alone (slice-002a2, Design 1).
 */
export const storeTypeSchema = z.enum(["sqlite", "evolu", JSONL_FS, "parity"]);
export const STORE_TYPES = storeTypeSchema.options;
export type StoreType = Inferred<typeof storeTypeSchema>;

/** A store that holds facts: any type but `parity`, which is over them. */
export const heldStoreSchema = storeTypeSchema.exclude(["parity"]);
export type HeldStore = Inferred<typeof heldStoreSchema>;

/** A store that's a database in the store's folder, on this machine alone: any that holds facts but the repo's own files. */
export const databaseStoreSchema = heldStoreSchema.exclude([JSONL_FS]);
export type DatabaseStore = Inferred<typeof databaseStoreSchema>;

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
