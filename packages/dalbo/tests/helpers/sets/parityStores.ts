import { VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { NODE_TIMING, NO_RELAY, wsAt } from "dalbo-facts/shared-test";
import { copyFile, rename } from "node:fs/promises";
import { join } from "node:path";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { copyFacts } from "#src/commands/copying/factsCopy.ts";
import { nodeProcesses } from "#src/adapters/node.ts";
import {
  realClock,
  relayAddressSchema,
  type Agent,
  agentSchema,
  type StoreFolder,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  openEvoluStore,
} from "dalbo-store-evolu";
import { writeConfig } from "#src/adapters/opening/make.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "dalbo-store-sqlite";
import { fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";
import { tempFolder } from "dalbo-vitest-preset";

/** A store folder, and its two stores' places, as `DevParityStore` finds them: SQLite made. */
export const freshStores = () => {
  const folder = storeFolderSchema.parse(tempFolder("dalbo-parity-"));
  const sqliteFile = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, sqliteFile, TEN_SECONDS, NODE_TIMING);
  return Promise.resolve({
    folder,
    sqliteFile,
    evoluFolder: evoluFolderSchema.parse(join(folder, "dalbo-db-evolu")),
  });
};

/**
 * Facts copied as `dalbo facts copy` copies them, as agent-a with no relay, over the real stores in
 * `folder`, set up as `init` sets version 1's pair up (slice-003a2c).
 */
export const copiedOver = async (folder: StoreFolder, facts: Facts) => {
  await writeConfig(folder, configOf("parity", null, VERSION_4.at(-1) ?? newest));
  return copyFacts(
    {
      ...fakeContext({ files: workspaceFiles("dalbo-mono-repo"), testStoreDir: folder }).ctx,
      facts,
    },
    path("/repo/packages/p"),
    { author: agentSchema.parse("agent-a"), relay: relayAddressSchema.parse(wsAt("localhost:9/")) },
  );
};

/** An Evolu store of `author`'s own, written alone, on `folder`. */
export const evoluAlone = (folder: EvoluFolder, author: Agent) =>
  openEvoluStore(DALBO_EVOLU, {
    folder,
    author,
    relay: NO_RELAY,
    clock: realClock,
    running: nodeProcesses.running,
  });

/** SQLite alone at `file`, as `author`: what a test writes or reads behind the pair. */
export const sqliteAs = (file: SqliteFile, author: Agent) =>
  openSqliteStore(DALBO_SQLITE, file, author, TEN_SECONDS, NODE_TIMING);

/** A copy of SQLite's file put in its place, and the file itself moved aside, as a rebuild does: whoever has it open has the one aside. */
export const putAnew = async (file: SqliteFile): Promise<void> => {
  await copyFile(file, `${file}.new`);
  await rename(file, `${file}.aside`);
  await rename(`${file}.new`, file);
};
