import { NODE_TIMING } from "./locks/timed.ts";
import { join } from "node:path";
import type { Facts } from "../../src/adapters/ports.ts";
import { copyFacts } from "../../src/commands/factsCopy.ts";
import { nodeProcesses } from "../../src/adapters/node.ts";
import { nodeClock } from "../../src/adapters/node/lock.ts";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  openEvoluStore,
} from "../../src/facts/evoluStore.ts";
import { writeConfig } from "../../src/facts/layout/make.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "../../src/facts/sqliteStore.ts";
import { type StoreFolder, storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { fakeContext, path, workspaceFiles } from "./fakeContext.ts";
import { configOf, VERSION_3 } from "./storeConfigs.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { NO_RELAY, wsAt } from "./parts.ts";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";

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

export type FreshStores = Awaited<ReturnType<typeof freshStores>>;

/**
 * Facts copied as `dalbo facts copy` copies them, as agent-a with no relay, over the real stores in
 * `folder`, set up as `init` sets version 1's pair up (slice-003a2c).
 */
export const copiedOver = async (folder: StoreFolder, facts: Facts) => {
  await writeConfig(folder, configOf("parity", null, VERSION_3.at(-1)));
  return copyFacts(
    { ...fakeContext({ files: workspaceFiles(), testStoreDir: folder }).ctx, facts },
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
    clock: nodeClock,
    running: nodeProcesses.running,
  });

/** SQLite alone at `file`, as `author`: what a test writes or reads behind the pair. */
export const sqliteAs = (file: SqliteFile, author: Agent) =>
  openSqliteStore(DALBO_SQLITE, file, author, TEN_SECONDS, NODE_TIMING);
