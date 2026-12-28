import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { Name } from "@evolu/common";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type Agent,
  agentSchema,
  type FilePath,
  filePathSchema,
  isNamed,
  STORE_FILES,
} from "dalbo-facts";

/** The Evolu store's folder: the store folder's `dalbo-db-evolu`. */
export const evoluFolderSchema = defaultBranded(
  "EvoluFolder",
  z.string().refine(isNamed(STORE_FILES.evolu), `Evolu's folder is named ${STORE_FILES.evolu}`),
).schema();
export type EvoluFolder = Inferred<typeof evoluFolderSchema>;

/** What each author's Evolu app (and so their database file) is named after, with their name. */
export const APP_PREFIX = "dalbo-db";

/**
 * An author's Evolu database: `dalbo-db-<author>-<owner id>.db` in the Evolu store's folder. A
 * SQLite file too, encrypted: its `.db` and its folder tell it from the SQLite store's
 * `dalbo-db.sqlite` (storeWhere.ts).
 */
export const evoluFileSchema = defaultBranded(
  "EvoluFile",
  z
    .string()
    .regex(
      /[\\/]dalbo-db-evolu[\\/]dalbo-db-[^\\/]+-[\w-]{22}\.db$/u,
      "an author's Evolu database is dalbo-db-evolu/dalbo-db-<author>-<owner id>.db",
    ),
).schema();
export type EvoluFile = Inferred<typeof evoluFileSchema>;

/** The file of a database, by Evolu's name for it. */
export const evoluFileNamed = (folder: EvoluFolder, database: Name): EvoluFile =>
  evoluFileSchema.parse(join(folder, `${database}.db`));

/** What an author's database is known by in the process, whether it's there yet or not: its folder and its author. */
export const databaseOf = (folder: EvoluFolder, author: Agent): FilePath =>
  filePathSchema.parse(join(folder, `${APP_PREFIX}-${author}`));

/** Evolu's id in a database's name: 22 characters, letters, digits, `-` and `_`. */
const EVOLU_ID = /^[\w-]{22}\.db$/u;

/**
 * The file an author's Evolu database is kept in, or null before its author has opened it: by its
 * name, `dalbo-db-<author>-<id>.db`, the id's length telling `cl` apart from `cl-vk7`.
 */
export const evoluFileOf = async (
  folder: EvoluFolder,
  author: Agent,
): Promise<EvoluFile | null> => {
  const prefix = `${APP_PREFIX}-${author}-`;
  const name = (await readdir(folder)).find(
    (each) => each.startsWith(prefix) && EVOLU_ID.test(each.slice(prefix.length)),
  );
  return name === undefined ? null : evoluFileSchema.parse(join(folder, name));
};

/**
 * The authors whose Evolu database is in the folder: each with a secret and a file. An author with
 * a secret and no file yet is left out, so dalbo never makes a database for someone else.
 */
export const evoluAuthorsIn = async (folder: EvoluFolder): Promise<readonly Agent[]> => {
  const secrets = (await readdir(join(folder, "authors")).catch(() => [])).filter((name) =>
    name.endsWith(".secret"),
  );
  const named = secrets.map((name) => agentSchema.parse(name.slice(0, -".secret".length)));
  const kept = await Promise.all(
    named.map(async (each) => ((await evoluFileOf(folder, each)) === null ? null : each)),
  );
  return kept.filter((each) => each !== null);
};
