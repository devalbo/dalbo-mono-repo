import { existsSync } from "node:fs";
import { access, readdir } from "node:fs/promises";
import { basename, join } from "node:path";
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
  type StoreFolder,
} from "dalbo-facts";
import { type KeptWhole, type StoreKeeping, wholeAlone } from "dalbo-store-interface";
import { evoluUnreadable } from "#src/faults/evoluUnreadable.ts";

/** The Evolu store's folder: the store folder's `dalbo-db-evolu`. */
export const evoluFolderSchema = defaultBranded(
  "EvoluFolder",
  z.string().refine(isNamed(STORE_FILES.evolu), `Evolu's folder is named ${STORE_FILES.evolu}`),
).schema();
export type EvoluFolder = Inferred<typeof evoluFolderSchema>;

/** Evolu's folder in a store's, there yet or not. */
export const evoluFolderIn = (folder: StoreFolder): EvoluFolder =>
  evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));

/** Whether anything of Evolu's is there. */
export const isFolderThere = (folder: EvoluFolder): boolean => existsSync(folder);

/** The same, and so whether it's missing: it's one store, by itself. */
export const whetherThere = (
  folder: EvoluFolder,
): Pick<StoreKeeping<never, never, null>, "isThere"> & KeptWhole => {
  const isThere = () => isFolderThere(folder);
  return { isThere, ...wholeAlone("evolu", isThere) };
};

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

/** What a file or folder in Evolu's folder is called there. */
const evoluEntrySchema = defaultBranded("EvoluEntry", z.string()).schema();
export type EvoluEntry = Inferred<typeof evoluEntrySchema>;

/** The names of all that's in Evolu's folder. */
export const entriesIn = async (folder: EvoluFolder): Promise<readonly EvoluEntry[]> => {
  const names = await readdir(folder);
  return names.map((name) => evoluEntrySchema.parse(name));
};

const FILE_NAME = /^dalbo-db-(?<author>.+)-[\w-]{22}\.db$/u;
const namedSchema = z.object({ author: agentSchema });

/** Whose database a file is, by its name; null for a file that's none. */
export const authorNamedIn = (name: EvoluEntry): Agent | null =>
  namedSchema.safeParse(FILE_NAME.exec(name)?.groups).data?.author ?? null;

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
  const names = await readdir(folder);
  const name = names.find(
    (each) => each.startsWith(prefix) && EVOLU_ID.test(each.slice(prefix.length)),
  );
  return name === undefined ? null : evoluFileSchema.parse(join(folder, name));
};

/** `file` and those SQLite keeps beside it, each that's there; none where there's no `file`. */
export const thereWith = async (
  folder: EvoluFolder,
  file: EvoluFile | null,
): Promise<readonly FilePath[]> => {
  const found = await readdir(folder);
  const names = new Set(found);
  if (file === null || !names.has(basename(file))) return [];
  return ["", "-wal", "-shm"]
    .map((end) => filePathSchema.parse(`${file}${end}`))
    .filter((each) => names.has(basename(each)));
};

/** No such folder or file: nobody has written there yet. */
const NOT_THERE = z.object({ code: z.literal("ENOENT") });
/** Whether a secret is there. Where that can't be told, as in a folder that may not be looked in, it's said, and none is made: the author may have one. */
export const isThere = (folder: EvoluFolder, file: FilePath): Promise<boolean> =>
  access(file).then(
    () => true,
    (error: Error) =>
      NOT_THERE.safeParse(error).success
        ? false
        : Promise.reject(evoluUnreadable(folder, { is: "folder" }, error)),
  );

/** The names in the authors' folder, none where it isn't there; one that can't be listed is said, since whose facts are missing can't be. */
const secretsIn = (folder: EvoluFolder) =>
  readdir(join(folder, "authors")).catch((error: Error) =>
    NOT_THERE.safeParse(error).success
      ? []
      : Promise.reject(evoluUnreadable(folder, { is: "folder" }, error)),
  );

/**
 * The authors whose Evolu database is in the folder: each with a secret and a file. An author with
 * a secret and no file yet is left out, so dalbo never makes a database for someone else.
 */
export const evoluAuthorsIn = async (folder: EvoluFolder): Promise<readonly Agent[]> => {
  const names = await secretsIn(folder);
  const secrets = names.filter((name) => name.endsWith(".secret"));
  const named = secrets.map((name) => agentSchema.parse(name.slice(0, -".secret".length)));
  const kept = await Promise.all(
    named.map(async (each) => {
      const file = await evoluFileOf(folder, each);
      return file === null ? null : each;
    }),
  );
  return kept.filter((each) => each !== null);
};
