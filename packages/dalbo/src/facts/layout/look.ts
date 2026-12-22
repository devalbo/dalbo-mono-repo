import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { LockTiming } from "../../recording/usage/lockTimings.contract.ts";
import type { LockWait } from "../lockWait.ts";
import { sqliteFileSchema } from "../sqliteStore.ts";
import type { StoreFolder } from "../storeWhere.ts";
import { JSON_STORE_FILES, JSONL_FS, STORE_FILES } from "../storeWhere.ts";
import { jsonRootIn, readConfig } from "./configRead.ts";
import { readMigrations } from "./migrations.ts";
import type { StoreSeen } from "./version.ts";

/** The config's text, or null when there's none. */
const configText = (folder: StoreFolder): string | null => {
  try {
    return readFileSync(join(folder, STORE_FILES.config), "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
};

/**
 * What's in a store folder, for `judge`: its config read, SQLite's own list, whether Evolu's folder
 * is there; changing nothing in it (slice-003a2c, Design 1). The relay's folder and the lock aren't
 * looked at: neither says what the folder holds.
 */
export const lookAt = async (
  folder: StoreFolder,
  lockWait: LockWait,
  timing: LockTiming,
): Promise<StoreSeen> => {
  const file = sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite));
  const config = readConfig(configText(folder));
  const root = jsonRootIn(config);
  return {
    config,
    sqlite: existsSync(file) ? await readMigrations(file, lockWait, timing) : "absent",
    evolu: existsSync(join(folder, STORE_FILES.evolu)) ? "there" : "absent",
    [JSONL_FS]:
      root !== null && existsSync(join(root, JSON_STORE_FILES.store)) ? "there" : "absent",
  };
};
