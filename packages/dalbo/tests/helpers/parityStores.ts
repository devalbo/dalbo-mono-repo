import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Facts } from "../../src/adapters/ports.ts";
import { copyFacts } from "../../src/commands/factsCopy.ts";
import { evoluFolderSchema } from "../../src/facts/evoluStore.ts";
import { writeConfig } from "../../src/facts/layout/make.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, makeSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import { type StoreFolder, storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { fakeContext, path, workspaceFiles } from "./fakeContext.ts";
import { configOf, VERSION_2 } from "./storeConfigs.ts";

/** A store folder, and its two stores' places, as `DevParityStore` finds them: SQLite made. */
export const freshStores = async () => {
  const folder = storeFolderSchema.parse(await mkdtemp(join(tmpdir(), "dalbo-parity-")));
  const sqliteFile = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, sqliteFile);
  return {
    folder,
    sqliteFile,
    evoluFolder: evoluFolderSchema.parse(join(folder, "dalbo-db-evolu")),
  };
};

export type FreshStores = Awaited<ReturnType<typeof freshStores>>;

/**
 * Facts copied as `dalbo facts copy` copies them, as agent-a with no relay, over the real stores in
 * `folder`, set up as `init` sets version 1's pair up (slice-003a2c).
 */
export const copiedOver = async (folder: StoreFolder, facts: Facts) => {
  await writeConfig(folder, configOf("parity", null, VERSION_2.at(-1)));
  return copyFacts(
    { ...fakeContext({ files: workspaceFiles(), testStoreDir: folder }).ctx, facts },
    path("/repo/packages/p"),
    { author: agentSchema.parse("agent-a"), relay: relayAddressSchema.parse("ws://localhost:9/") },
  );
};
