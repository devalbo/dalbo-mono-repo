import { snapshot, wsAt } from "dalbo-facts/shared-test";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect } from "vitest";
import { z } from "zod";
import { defaultBranded, type Inferred } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  type OldRow,
  relayAddressSchema,
  storeFolderSchema,
} from "dalbo-facts";
import { checkedRowsIn } from "#src/facts/migrating/readOld.ts";
import { dalbo, freshWorkspace, storeOf } from "./realDalbo.ts";
import { sqliteIn, VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { keptIn } from "#tests/helpers/sqlite/kept.ts";
import { makeVersionOne } from "#tests/helpers/older/versionOne.ts";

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

export const configAt = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(storeOf(workspace), "dalbo-store.json"));
export const configOf = async (workspace: FilePath): Promise<Config> => {
  const contents = await readFile(configAt(workspace), "utf8");
  return configSchema.parse(JSON.parse(contents));
};
export const changed = async (
  workspace: FilePath,
  change: (config: Config) => void,
): Promise<void> => {
  const config = await configOf(workspace);
  change(config);
  await writeFile(configAt(workspace), `${JSON.stringify(config, null, 2)}\n`);
};

export const init = (workspace: FilePath, kind: Kind) =>
  dalbo(workspace, ["init", "--store", kind], AS);

/** Version 1's store, its two authors' facts in it, set up by `init`. */
export const setUp = async (kind: Kind, migrations = VERSION_1.length): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  await makeVersionOne(storeOf(workspace), kind, NO_RELAY, migrations);
  await expect(init(workspace, kind)).resolves.toMatchObject({ code: 0 });
  return workspace;
};

/** Every file but the lock, the one thing a refusal may leave (Design 1). */
export const held = (folder: FilePath): ReturnType<typeof snapshot> =>
  Object.fromEntries(
    Object.entries(snapshot(folder)).filter(([name]) => !name.startsWith("dalbo-store.lock")),
  );

/** Version 1's slices in SQLite, as a refused bring-up leaves them: read as they are, since no store opens on its list. */
export const sqliteFacts = async (folder: FilePath): Promise<readonly OldRow[]> => {
  const rows = await checkedRowsIn(keptIn(storeFolderSchema.parse(folder)));
  return rows.filter(({ type }) => type === "slice").toSorted((a, b) => a.id.localeCompare(b.id));
};

const secretSchema = defaultBranded("HeldSecret", z.string()).schema();

/** What every secret file under Evolu's folder holds. */
export const secretsIn = async (
  folder: FilePath,
): Promise<readonly Inferred<typeof secretSchema>[]> => {
  const names = await readdir(join(folder, "dalbo-db-evolu"), { recursive: true });
  const secrets = names.filter((name) => name.endsWith(".secret"));
  expect(secrets.length).toBeGreaterThan(0);
  return Promise.all(
    secrets.map(async (name) => {
      const text = await readFile(join(folder, "dalbo-db-evolu", name), "utf8");
      return secretSchema.parse(text.trim());
    }),
  );
};

export const sqlSchema = defaultBranded("HeldSql", z.string()).schema();
export const onSqlite = (workspace: FilePath, sql: Inferred<typeof sqlSchema>): void => {
  const db = new DatabaseSync(sqliteIn(storeOf(workspace)));
  db.exec(sql);
  db.close();
};
