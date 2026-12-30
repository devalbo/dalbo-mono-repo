import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type FilePath,
  filePathSchema,
  type StoreFolder,
  JSON_STORE_FILES,
  type StoreFile,
  type HeldStore,
  JSONL_FS,
  jsonLogsAt,
  STORE_FILES,
} from "dalbo-facts";
import { recordsFolderOf } from "#src/facts/layout/config.ts";
import { type ConfigRead, readConfig } from "#src/facts/layout/configRead.ts";
import type { JudgedStore, StoreSeen } from "#src/facts/layout/version.ts";

/** The config's text, or null when there's none. */
const configText = (folder: StoreFolder) => {
  try {
    return readFileSync(join(folder, STORE_FILES.config), "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
};

/** A store folder's config alone, no store in it looked at (slice-043). */
export const configOf = (folder: StoreFolder): Promise<ConfigRead> =>
  Promise.resolve().then(() => readConfig(configText(folder)));

/** What SQLite keeps beside its file, each that's there: a `-wal` left is written over whatever file has the name next (slice-033d2). */
export const besideSqlite = (folder: StoreFolder): readonly FilePath[] =>
  ["-wal", "-shm"]
    .map((end) => filePathSchema.parse(join(folder, `${STORE_FILES.sqlite}${end}`)))
    .filter((file) => existsSync(file));

/** Whether a store's file or folder is there. */
const presenceOf = (path: FilePath): StoreSeen["evolu"] => (existsSync(path) ? "there" : "absent");

/** Whether one store of a judged folder is there, by its files: the JSON store's at the root the config names. */
export const isThereIn = ({ folder, recordsFolder }: JudgedStore, store: HeldStore): boolean => {
  if (store !== JSONL_FS) return existsSync(join(folder, STORE_FILES[store]));
  return recordsFolder !== null && existsSync(jsonLogsAt(recordsFolder));
};

/**
 * What's in a store folder, for `judge`: its config read, and whether each store's files are there. It opens no store, so it
 * changes nothing (slice-062, Design 1). The relay's folder and the lock aren't looked at: neither says what the folder holds.
 */
export const lookAt = (folder: StoreFolder): Promise<StoreSeen> =>
  configOf(folder).then((config) => {
    const root = config.is === "read" ? recordsFolderOf(config.config) : null;
    const at = (name: StoreFile) => presenceOf(filePathSchema.parse(join(folder, name)));
    return {
      config,
      sqlite: at(STORE_FILES.sqlite),
      evolu: at(STORE_FILES.evolu),
      [JSONL_FS]:
        root === null
          ? "absent"
          : presenceOf(filePathSchema.parse(join(root, JSON_STORE_FILES.store))),
    };
  });
