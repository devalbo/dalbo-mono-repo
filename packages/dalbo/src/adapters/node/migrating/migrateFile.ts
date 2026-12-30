import { existsSync } from "node:fs";
import { readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  type FilePath,
  filePathSchema,
  fileTextSchema,
  STORE_FILES,
  type StoreFolder,
} from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import { MIGRATE_KEPT_FILE } from "#src/facts/migrating/migrateKept.contract.ts";
import {
  type MigrateFile,
  migrateKeptFrom,
  migrateKeptText,
} from "#src/facts/migrating/migrateKept.ts";

/** What `facts migrate` brings every store to, in a file of the store's folder (slice-062h, Design 3). */

/** A folder's leave to be looked in, left out of what a file is given. */
const FILE_LEAVE = 0o666;

const fileIn = (folder: StoreFolder): FilePath =>
  filePathSchema.parse(join(folder, MIGRATE_KEPT_FILE));

/** Whole or not at all: beside its name, on the disk, then renamed over it, for whoever may read the store's config. */
const keep: MigrateFile["keep"] = async (folder, kept) => {
  const file = fileIn(folder);
  const { mode } = await stat(join(folder, STORE_FILES.config));
  await rm(`${file}.new`, { force: true });
  await writeFile(`${file}.new`, migrateKeptText(kept), { flush: true, mode: mode & FILE_LEAVE });
  await rename(`${file}.new`, file);
};

/** The file, by what this dalbo has of migrations. */
export const migrateFileFor = (known: readonly Migration[]): MigrateFile => ({
  left: async (folder) => {
    const file = fileIn(folder);
    if (!existsSync(file)) return { is: "none" };
    const text = await readFile(file, "utf8");
    const kept = migrateKeptFrom(fileTextSchema.parse(text), known);
    return typeof kept === "string" ? { is: "unusable", file, why: kept } : { is: "left", kept };
  },
  keep,
  forget: async (folder) => {
    await rm(fileIn(folder), { force: true });
  },
});
