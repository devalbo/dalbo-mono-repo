import { NODE_TIMING } from "./locks/timed.ts";
import { cp, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect } from "vitest";
import { z } from "zod";
import type { FilePath } from "../../src/facts/basics/paths.ts";
import { evoluAuthorsIn, openEvoluReader } from "../../src/facts/evoluReader.ts";
import { evoluFolderSchema } from "../../src/facts/evoluStore.ts";
import { V1_EVOLU, v1SqliteOf } from "../../src/facts/v1/stores.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { DALBO_SQLITE, openSqliteStore } from "../../src/facts/sqliteStore.ts";
import { dalbo, freshWorkspace, storeOf } from "./realDalbo.ts";
import { snapshot } from "./folders.ts";
import { sqliteIn } from "./sqlite/sqliteFiles.ts";
import { VERSION_1 } from "./storeConfigs.ts";
import { makeVersionOne } from "./older/versionOne.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { wsAt } from "./parts.ts";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";

/**
 * Stores on real files for slice-003a2c's checks (cl-rv1's verification): version 1's, by two
 * authors, set up by `init`, and what's in them read without changing them.
 */

const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));
export const AS = { DALBO_AUTHOR: "devalbo" };

type Kind = "sqlite" | "evolu" | "parity";

const configSchema = z.looseObject({
  stores: z.array(
    z.looseObject({
      id: z.string(),
      type: z.string(),
      config: z.looseObject({ stores: z.array(z.string()).optional() }),
      version: z.looseObject({ name: z.string(), hash: z.string() }).optional(),
    }),
  ),
});
type Config = z.infer<typeof configSchema>;

export const configAt = (workspace: FilePath): string =>
  join(storeOf(workspace), "dalbo-store.json");
export const configOf = async (workspace: FilePath): Promise<Config> =>
  configSchema.parse(JSON.parse(await readFile(configAt(workspace), "utf8")));
export const changed = async (
  workspace: FilePath,
  change: (config: Config) => void,
): Promise<void> => {
  const config = await configOf(workspace);
  change(config);
  await writeFile(configAt(workspace), `${JSON.stringify(config, null, 2)}\n`);
};

/** The entry of `type` set to version 1's fourth migration, as a dalbo a migration behind wrote it. */
export const setBack = (workspace: FilePath, type: string): Promise<void> =>
  changed(workspace, (config) => {
    for (const entry of config.stores) {
      if (entry.type === type) Object.assign(entry, { version: { ...VERSION_1.at(-2) } });
    }
  });

export const init = (workspace: FilePath, kind: Kind) =>
  dalbo(workspace, ["init", "--store", kind], AS);

/** Version 1's store, its two authors' facts in it, set up by `init`. */
export const setUp = async (kind: Kind, migrations = VERSION_1.length): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  await makeVersionOne(storeOf(workspace), kind, NO_RELAY, migrations);
  expect(await init(workspace, kind)).toMatchObject({ code: 0 });
  return workspace;
};

/** The pair, both stores a migration behind. */
export const olderPair = async (): Promise<FilePath> => {
  const workspace = await setUp("parity", VERSION_1.length - 1);
  await setBack(workspace, "evolu");
  return workspace;
};

export const migrate = (workspace: FilePath, store = "") =>
  dalbo(workspace, ["facts", "migrate"], { ...AS, DALBO_STORE: store });

/** Every file but the lock, the one thing a refusal may leave (Design 1). */
export const held = (folder: string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    Object.entries(snapshot(folder)).filter(([name]) => !name.startsWith("dalbo-store.lock")),
  );
export const only = (files: Readonly<Record<string, string>>, start: string) =>
  Object.fromEntries(Object.entries(files).filter(([name]) => name.startsWith(start)));

/** Version 1's facts in SQLite, as a refused bring-up leaves them. */
export const sqliteFacts = async (folder: string) => {
  const store = openSqliteStore(
    v1SqliteOf(DALBO_SQLITE.migrations),
    sqliteIn(folder),
    null,
    TEN_SECONDS,
    NODE_TIMING,
  );
  const facts = await store.list("slice");
  await store[Symbol.asyncDispose]();
  return facts.toSorted((a, b) => a.id.localeCompare(b.id));
};

/** Each author's facts in Evolu, read from a copy, since opening a database changes its files. */
export const evoluFacts = async (folder: string) => {
  const copy = join(tempFolder("dalbo-read-"), "dalbo-db-evolu");
  await cp(join(folder, "dalbo-db-evolu"), copy, { recursive: true });
  const at = evoluFolderSchema.parse(copy);
  const facts: unknown[] = [];
  for (const author of (await evoluAuthorsIn(at)).toSorted()) {
    const reader = await openEvoluReader(V1_EVOLU, { folder: at, author });
    facts.push([author, await reader.list("slice")]);
    await reader[Symbol.asyncDispose]();
  }
  return facts;
};

/** What every secret file under Evolu's folder holds. */
export const secretsIn = async (folder: string): Promise<readonly string[]> => {
  const names = await readdir(join(folder, "dalbo-db-evolu"), { recursive: true });
  const secrets = names.filter((name) => name.endsWith(".secret"));
  expect(secrets.length).toBeGreaterThan(0);
  return Promise.all(
    secrets.map(async (name) =>
      (await readFile(join(folder, "dalbo-db-evolu", name), "utf8")).trim(),
    ),
  );
};

export const onSqlite = (workspace: FilePath, sql: string): void => {
  const db = new DatabaseSync(sqliteIn(storeOf(workspace)));
  db.exec(sql);
  db.close();
};
