import { existsSync } from "node:fs";
import { readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  type DatabaseStore,
  type FilePath,
  filePathSchema,
  fileTextSchema,
  STORE_FILES,
  type StoreFolder,
} from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import { keptFrom, keptText, type RewriteFiles } from "#src/facts/migrating/rewriteKept.ts";

/** What a rewrite comes of, in files of the store's folder (slice-062b, Design 6). */

/** Its name in the store's folder: one a store, since SQLite's and Evolu's are in one folder and each is migrated by itself. */
export const REWRITE_KEPT_FILES: {
  readonly [S in DatabaseStore]: `dalbo-store-rewriting-${S}.json`;
} = {
  sqlite: "dalbo-store-rewriting-sqlite.json",
  evolu: "dalbo-store-rewriting-evolu.json",
};

/** A folder's leave to be looked in, left out of what a file is given. */
const FILE_LEAVE = 0o666;

const keptFile = (folder: StoreFolder, store: DatabaseStore): FilePath =>
  filePathSchema.parse(join(folder, REWRITE_KEPT_FILES[store]));

/** Whole or not at all: beside its name, on the disk, then renamed over it, for whoever may read the store. */
const keep: RewriteFiles["keep"] = async (folder, store, kept) => {
  const file = keptFile(folder, store);
  const { mode } = await stat(join(folder, STORE_FILES[store]));
  await rm(`${file}.new`, { force: true });
  await writeFile(`${file}.new`, keptText(store, kept), { flush: true, mode: mode & FILE_LEAVE });
  await rename(`${file}.new`, file);
};

/** The files, by what this dalbo has of migrations. */
export const rewriteFilesFor = (known: readonly Migration[]): RewriteFiles => ({
  left: async (folder, store) => {
    const file = keptFile(folder, store);
    if (!existsSync(file)) return { is: "none" };
    const text = await readFile(file, "utf8");
    const kept = keptFrom(fileTextSchema.parse(text), store, known);
    return typeof kept === "string" ? { is: "unusable", file, why: kept } : { is: "left", kept };
  },
  keep,
  forget: async (folder, store) => {
    await rm(keptFile(folder, store), { force: true });
  },
});
