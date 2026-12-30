import { snapshot } from "dalbo-facts/shared-test";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect } from "vitest";
import { z } from "zod";
import { defaultBranded, type Inferred } from "dalbo-brands";
import {
  factTypeNameSchema,
  type FilePath,
  filePathSchema,
  type OldRow,
  storeFolderSchema,
} from "dalbo-facts";
import { V1_FACTS } from "#tests/helpers/older/v1Schemas.ts";
import { dalbo, freshWorkspace, storeOf } from "./realDalbo.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { keptIn } from "#tests/helpers/sqlite/kept.ts";

/**
 * Stores on real files for slice-003a2c's checks (cl-rv1's verification): two authors' slices in
 * one set up by `init`, and what's in them read without changing them.
 */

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

/** A store set up by `init`, two authors' slices in it. */
export const setUp = async (kind: Kind): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  await expect(init(workspace, kind)).resolves.toMatchObject({ code: 0 });
  for (const author of ["devalbo", "cl-x"]) {
    const added = await dalbo(workspace, ["slice", "add", "--name", `${author}'s`], {
      DALBO_AUTHOR: author,
    });
    expect(added.code, added.stdout + added.stderr).toBe(0);
  }
  return workspace;
};

/** Every file but the lock, the one thing a refusal may leave (Design 1). */
export const held = (folder: FilePath): ReturnType<typeof snapshot> =>
  Object.fromEntries(
    Object.entries(snapshot(folder)).filter(([name]) => !name.startsWith("dalbo-store.lock")),
  );

/** Version 1's slices in SQLite, as a refused bring-up leaves them: read as they are, since no store opens on its list. */
export const sqliteFacts = async (folder: FilePath): Promise<readonly OldRow[]> => {
  const kinds = new Map([[factTypeNameSchema.parse("slice"), V1_FACTS.slice]]);
  const rows = await keptIn(storeFolderSchema.parse(folder)).rowsAsWritten(kinds);
  return rows.toSorted((a, b) => a.id.localeCompare(b.id));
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
