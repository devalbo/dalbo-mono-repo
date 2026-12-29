import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type DalboFacts,
  type FilePath,
  filePathSchema,
  type StoreFolder,
  JSON_STORE_FILES,
  JSONL_FS,
  STORE_FILES,
} from "dalbo-facts";
import type { KeepingIn, ListFound } from "dalbo-store-interface";
import { type ConfigRead, jsonRootIn, readConfig } from "./configRead.ts";
import { sqliteWordsSchema, type StoreSeen } from "./version.ts";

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

/** SQLite's list as `judge` takes it: a file with none of dalbo's is one that lacks them all. */
const sqliteSeen = (found: ListFound, folder: StoreFolder): StoreSeen["sqlite"] => {
  switch (found.is) {
    case "no-file":
      return "absent";
    case "none":
      return { migrations: [] };
    case "unreadable":
      return {
        unreadable: sqliteWordsSchema.parse(found.why),
        problem: found.problem,
        beside: besideSqlite(folder),
      };
    case "list":
      return { migrations: found.migrations };
  }
};

/**
 * What's in a store folder, for `judge`: its config read, SQLite's own list, whether Evolu's folder
 * is there; changing nothing in it (slice-003a2c, Design 1). The relay's folder and the lock aren't
 * looked at: neither says what the folder holds.
 */
export const lookAt = async (
  folder: StoreFolder,
  sqliteIn: KeepingIn<DalboFacts>,
): Promise<StoreSeen> => {
  const config = readConfig(configText(folder));
  const root = jsonRootIn(config);
  const found = await sqliteIn(folder).listFound();
  return {
    config,
    sqlite: sqliteSeen(found, folder),
    evolu: existsSync(join(folder, STORE_FILES.evolu)) ? "there" : "absent",
    [JSONL_FS]:
      root !== null && existsSync(join(root, JSON_STORE_FILES.store)) ? "there" : "absent",
  };
};
