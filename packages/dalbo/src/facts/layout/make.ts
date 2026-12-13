import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { openEvoluReader } from "../evoluReader.ts";
import { DALBO_EVOLU, evoluFolderSchema } from "../evoluStore.ts";
import type { Agent } from "../sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../sqliteStore.ts";
import type { StoreFolder } from "../storeWhere.ts";
import { STORE_FILES } from "../storeWhere.ts";
import type { StoreConfig } from "./config.ts";
import { storeConfigSchema } from "./config.ts";
import type { Kept } from "./setUp.ts";

/**
 * A store made whole, then closed (slice-003a2c, implementation, choice 3): SQLite's file made and
 * migrated; Evolu's database for `author` opened as a reader is, one fact type listed, which makes
 * its tables, with no relay waited for.
 */
export const makeStore = async (folder: StoreFolder, store: Kept, author: Agent): Promise<void> => {
  await mkdir(folder, { recursive: true });
  if (store === "sqlite") {
    const sqlite = openSqliteStore(
      DALBO_SQLITE,
      sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)),
      author,
    );
    await sqlite.close();
    return;
  }
  const evolu = await openEvoluReader(DALBO_EVOLU, {
    folder: evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)),
    author,
  });
  try {
    await evolu.list("slice");
  } finally {
    await evolu.close();
  }
};

/** The config as a person would want to read it: two spaces, the schema's order, a line end last. */
export const configText = (config: StoreConfig): string =>
  `${JSON.stringify(storeConfigSchema.parse(config), null, 2)}\n`;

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
