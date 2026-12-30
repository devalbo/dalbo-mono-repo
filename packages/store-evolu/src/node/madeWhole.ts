import { type Running, pidSchema, type FilePath, filePathSchema, type Agent } from "dalbo-facts";
import { randomBytes } from "node:crypto";
import { link, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { createQueryBuilder } from "@evolu/common";
import { appAt, type OpenApp, ownersIn, secretFilesOf } from "./app.ts";
import { platformApart } from "./evoluNode.ts";
import type { AnyTables } from "#src/evoluTables.ts";
import { databaseOf, type EvoluFolder, evoluFileOf, isThere } from "./files.ts";
import { thrownMaking, type Whose } from "#src/faults/thrownFrom.ts";

/**
 * An author's Evolu database, and the secrets it's opened with, appear in the store's folder whole
 * or not at all (slice-033, Design 4; C2, C3): made in a folder of the maker's own there, then
 * linked to their names, which never replaces one another command made first. Made in place, as they
 * were, a second command could open a database with no tables yet, or read an empty secret.
 */

/** What every making folder's name starts with: the backup leaves them out (C9). */
export const MAKING = "making-";

/**
 * The author and the process a making folder is named for, read from its end, so an author's `-`
 * never misleads it: `making-<author>-<pid>-<unique>`, `<unique>` letters and digits alone.
 */
const madeBy = (name: FilePath) => {
  const named = /^making-(?<author>.+)-(?<pid>[1-9]\d*)-[a-z0-9]+$/u.exec(name)?.groups;
  return named === undefined
    ? null
    : { author: named.author, pid: pidSchema.parse(Number(named.pid)) };
};

/** This author's making folders whose process is gone, removed: killed before it could, it left them. */
const clearLeft = async (folder: EvoluFolder, author: Agent, running: Running): Promise<void> => {
  const names = await readdir(folder);
  for (const name of names) {
    const by = madeBy(filePathSchema.parse(name));
    if (by?.author === author) {
      const isRunning = await running(by.pid);
      if (!isRunning) await rm(join(folder, name), { recursive: true, force: true, maxRetries: 3 });
    }
  }
};

/** `made` given the name `as`, unless another command's is there by then: theirs is the one. */
export const linkedAs = async (made: FilePath, as: FilePath): Promise<void> => {
  await link(made, as).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "EEXIST") throw error;
  });
};

/** A secret of its own, readable by this user alone, written whole in `making`, then linked to `file`. */
const secretMade = async (making: FilePath, file: FilePath): Promise<void> => {
  const made = filePathSchema.parse(join(making, basename(file)));
  await writeFile(made, randomBytes(32).toString("base64url"), { mode: 0o600, flag: "wx" });
  await linkedAs(made, file);
};

/** The tables of an app's database made, by its first read. */
export const tablesMade = async (
  tables: AnyTables,
  { evolu }: Pick<OpenApp, "evolu">,
): Promise<void> => {
  for (const type of Object.keys(tables).slice(0, 1)) {
    await evolu.loadQuery(
      createQueryBuilder(tables)((db) => db.selectFrom(type).select("id").limit(1)),
    );
  }
};

/**
 * The author's database made in `making`, by an Evolu platform of its own, ended before the file is
 * linked, so nothing here still has it open. Its tables are made by the first read, not by the open.
 */
const databaseMade = async (
  tables: AnyTables,
  making: FilePath,
  { folder, author }: Whose,
): Promise<void> => {
  {
    // Both ended here, before the linking: the app, then its platform.
    await using platform = platformApart(databaseOf(folder, author), making);
    const owners = await ownersIn(folder, author);
    await using app = await appAt(tables, { author, owners }, platform.deps);
    await tablesMade(tables, app);
  }
  const names = await readdir(making);
  for (const name of names.filter((each) => each.endsWith(".db"))) {
    const made = filePathSchema.parse(join(making, name));
    await linkedAs(made, filePathSchema.parse(join(folder, name)));
  }
};

/** The files of the two secrets a database is opened with: the author's, then the group's. */
const bothSecrets = (folder: EvoluFolder, author: Agent): readonly FilePath[] => {
  const { own, group } = secretFilesOf(folder, author);
  return [own, group];
};

/** What `madeWhole` does, whatever fails thrown as it is. */
const madeIn = async (
  tables: AnyTables,
  { folder, author }: Whose,
  running: Running,
): Promise<void> => {
  await mkdir(join(folder, "authors"), { recursive: true });
  await clearLeft(folder, author, running);
  const files = bothSecrets(folder, author);
  const there = await Promise.all(files.map((file) => isThere(folder, file)));
  const database = await evoluFileOf(folder, author);
  if (there.every(Boolean) && database !== null) return;
  const unique = randomBytes(6).toString("hex");
  const making = filePathSchema.parse(
    join(folder, `${MAKING}${author}-${String(process.pid)}-${unique}`),
  );
  await mkdir(making);
  try {
    for (const file of files) {
      const isMade = await isThere(folder, file);
      if (!isMade) await secretMade(making, file);
    }
    await databaseMade(tables, making, { folder, author });
  } finally {
    await rm(making, { recursive: true, force: true });
  }
};

/**
 * The author's database there, whole, and its secrets: made apart and linked in where they aren't.
 * Run by whatever opens a database as its own author; a dead maker's folder of theirs is cleared
 * first, whether or not they've a database by now.
 */
export const madeWhole = (tables: AnyTables, whose: Whose, running: Running): Promise<void> =>
  madeIn(tables, whose, running).catch(thrownMaking(whose));
