import { existsSync } from "node:fs";
import { cp, mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { madeWhole, DALBO_EVOLU, evoluFolderSchema } from "dalbo-store-evolu";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";
import {
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  type Agent,
  type StoreFolder,
  STORE_FILES,
  storeFolderSchema,
  JSONL_FS,
} from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import type { ListKeepingIn } from "./keeping.ts";
import { type StoreConfig, storeConfigSchema } from "./config.ts";
import type { Kept } from "./setUp.ts";
import { jsonFilesAt, type JsonRoot, jsonRootSchema } from "dalbo-store-json";
import { type JudgedStore, madeStoreOf } from "./version.ts";
import { timeOf } from "./backup.ts";
import type { RewriteFiles } from "#src/facts/migrating/rewriteKept.ts";
import { besideSqlite } from "./look.ts";

/** What making, or bringing up, a store is given: SQLite's, in whichever folder, where a rewrite of old rows is kept, and which processes run. */
export interface Making extends Pick<FactsTimed, "running"> {
  readonly sqliteIn: ListKeepingIn;
  readonly rewriteFiles: RewriteFiles;
}

/**
 * A store made whole, then closed (slice-003a2c, implementation, choice 3): SQLite's file made and
 * migrated; Evolu's database for `author` made apart and linked in (slice-033), with no relay.
 */
export const makeStore = async (
  folder: StoreFolder,
  store: Kept,
  author: Agent,
  given: Making,
): Promise<void> => {
  await mkdir(folder, { recursive: true });
  if (store === "sqlite") {
    await given.sqliteIn(folder).madeFor(author);
    return;
  }
  const at = evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));
  await madeWhole(DALBO_EVOLU.tables, { folder: at, author }, given.running);
};

/** The config as a person would want to read it: two spaces, the schema's order, a line end last. */
export const configText = (config: StoreConfig): FileText =>
  fileTextSchema.parse(`${JSON.stringify(storeConfigSchema.parse(config), null, 2)}\n`);

/**
 * The config written whole: to `dalbo-store.json.new`, then renamed over, so a reader finds the old
 * one, or none, or the new one, never a part (implementation, choice 10).
 */
export const writeConfig = async (folder: StoreFolder, config: StoreConfig): Promise<void> => {
  const file = join(folder, STORE_FILES.config);
  await mkdir(folder, { recursive: true });
  await writeFile(`${file}.new`, configText(config));
  await rename(`${file}.new`, file);
};

/**
 * What a lost SQLite file left beside it, set aside by a name that says when, never deleted: SQLite
 * writes a `-wal` it finds over whatever file has the name, so the new one would silently be the old
 * one again, and `integrity_check` say `ok` (tried, slice-033d2; sqlite.org/howtocorrupt.html, 1.4).
 */
const leftAside = async (folder: StoreFolder): Promise<void> => {
  const file = join(folder, STORE_FILES.sqlite);
  const aside = `${file}-aside-${timeOf(Date.now())}`;
  await Promise.all(
    besideSqlite(folder).map((left) => rename(left, `${aside}${left.slice(file.length)}`)),
  );
};

/** SQLite's file, built whole in `at`, put in its place in `folder`. */
const sqlitePlaced = async (at: StoreFolder, folder: StoreFolder): Promise<void> => {
  await leftAside(folder);
  await rename(join(at, STORE_FILES.sqlite), join(folder, STORE_FILES.sqlite));
};

/** A lost SQLite file being filled, and how it's put in its place once it's closed. */
export interface Filling {
  readonly store: JudgedStore;
  readonly done: () => Promise<void>;
}

/**
 * A lost SQLite file filled in a folder of its own, `dalbo-store-filling/` (implementation, choice
 * 9): one a stopped copy left is deleted first, and a store made there. Once it's filled and closed,
 * `done` renames it into place, what the lost one left beside it set aside, so one stopped partway is still missing, never a part-filled store.
 */
export const fillingSqlite = async (
  folder: StoreFolder,
  runner: Agent,
  sqliteIn: ListKeepingIn,
): Promise<Filling> => {
  const at = storeFolderSchema.parse(join(folder, STORE_FILES.filling));
  await rm(at, { recursive: true, force: true });
  await mkdir(at, { recursive: true });
  await sqliteIn(at).madeFor(runner);
  return {
    store: madeStoreOf(at, null),
    done: async () => {
      await sqlitePlaced(at, folder);
      await rm(at, { recursive: true, force: true });
    },
  };
};

/** The JSON store's folder, there now: its root, and whether this made it. */
export interface JsonMade {
  readonly root: JsonRoot;
  readonly made: boolean;
}

/**
 * The JSON store's folder made, where the judged config says (slice-003a3, Design 6): empty, the
 * store is there, and holds nothing; one there already is left as it is, whatever it holds. Thrown
 * with no `jsonl-fs` entry.
 */
export const makeJson = async ({ jsonRoot }: JudgedStore): Promise<JsonMade> => {
  if (jsonRoot === null) throw new Error("the JSON store is made only at a root a config names");
  const made = await mkdir(jsonFilesAt(jsonRoot).store, { recursive: true });
  return { root: jsonRoot, made: made !== undefined };
};

/** Where `facts import`'s JSON store goes once it's checked, and the version its config names. */
export interface ImportingJson {
  readonly root: JsonRoot;
  readonly version: Migration;
}

/** A folder moved whole, copied then deleted where a rename can't, as across two disks. */
export const moved = async (from: FilePath, to: FilePath, renaming = rename): Promise<void> => {
  try {
    await renaming(from, to);
  } catch {
    await cp(from, to, { recursive: true, errorOnExist: true, force: false });
    await rm(from, { recursive: true, force: true });
  }
};

/** The config of a store built apart whose JSON store is at `root`, at `version`. */
export const jsonBuiltAt = (root: JsonRoot, version: Migration): StoreConfig =>
  storeConfigSchema.parse({
    format: 1,
    repo: null,
    stores: [{ id: JSONL_FS, type: JSONL_FS, config: { root }, version }],
    relay: { folder: STORE_FILES.relay },
  });

/** A store being built by `facts import`, and how it's put in place, or dropped. */
export interface Importing {
  readonly store: JudgedStore;
  /** Each store built moved into the folder, then the folder it was built in deleted. */
  readonly done: () => Promise<void>;
  /** The folder it was built in deleted, and nothing put in place. */
  readonly drop: () => Promise<void>;
}

/**
 * A store built by `facts import` in a folder of its own, `dalbo-store-importing/` (slice-003a2d,
 * Designs 3 and 5), one a stopped import left deleted first. Once it's checked, `done` moves its
 * SQLite file and Evolu folder into place; refused, `drop` deletes it, so the folder is left as it
 * was found, but for the lock's empty file.
 */
export const importingInto = async (
  folder: StoreFolder,
  json: ImportingJson | null,
): Promise<Importing> => {
  const at = storeFolderSchema.parse(join(folder, STORE_FILES.importing));
  const built = jsonRootSchema.parse(join(at, "json"));
  const drop = () => rm(at, { recursive: true, force: true });
  await drop();
  await mkdir(at, { recursive: true });
  return {
    store: madeStoreOf(at, json === null ? null : jsonBuiltAt(built, json.version)),
    done: async () => {
      if (existsSync(join(at, STORE_FILES.sqlite))) await sqlitePlaced(at, folder);
      if (existsSync(join(at, STORE_FILES.evolu)))
        await rename(join(at, STORE_FILES.evolu), join(folder, STORE_FILES.evolu));
      if (json !== null) {
        const [from, to] = [jsonFilesAt(built).store, jsonFilesAt(json.root).store];
        await moved(filePathSchema.parse(from), filePathSchema.parse(to));
      }
      await drop();
    },
    drop,
  };
};
