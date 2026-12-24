import { chmodSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * A test's temp folders, every one removed when its test file is done (slice-022a, A13; devalbo: "why
 * can't we delete the leftover tmp folders now?", then "22a now"). Made under the system's temp folder
 * and kept in a list; the preset's setup file (`tempCleanup.ts`, in every kind's run) removes the
 * list's folders in an `afterAll`, so a folder made in a test, a hook or a file's top goes the same
 * way, at its file's end, its folders made writable first, as a test may have locked one to read only.
 * A removal that fails fails the file, saying which.
 */

/** The start of a temp folder's name, its test's own: `dalbo-bin-`, `preset-`. */
export const tempPrefixSchema = defaultBranded(
  "TempPrefix",
  z.string().regex(/^[a-z][a-z0-9-]{0,60}-$/u),
).schema();
export type TempPrefix = Inferred<typeof tempPrefixSchema>;

/** A folder made here, whole, as the system named it. */
const tempFolderSchema = defaultBranded("TempFolder", z.string().min(1)).schema();
export type TempFolder = Inferred<typeof tempFolderSchema>;

/** The folders made in this test file and not yet removed. */
const made: TempFolder[] = [];

/** A new, empty folder under the system's temp folder, its name starting `prefix`; removed at the file's end. */
export const tempFolder = (prefix: unknown): TempFolder => {
  const folder = tempFolderSchema.parse(
    mkdtempSync(join(tmpdir(), tempPrefixSchema.parse(prefix))),
  );
  made.push(folder);
  return folder;
};

/** How a folder is removed; given, so a test can hold a removal that fails. */
export type Remove = (folder: TempFolder) => void;

/** Each folder under `folder`, and it, made the owner's to change: a test may have locked one to read only. */
const unlock = (folder: TempFolder): void => {
  chmodSync(folder, 0o700);
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (entry.isDirectory()) unlock(tempFolderSchema.parse(join(folder, entry.name)));
  }
};

const removeWhole: Remove = (folder) => {
  unlock(folder);
  rmSync(folder, { recursive: true, force: true });
};

/**
 * Every folder made so far removed, each tried; thrown, naming each, if any couldn't be. A folder not
 * removed stays listed, so a later call tries it again.
 */
export const removeTempFolders = (remove: Remove = removeWhole): void => {
  const failed = made.splice(0).flatMap((folder) => {
    try {
      remove(folder);
      return [];
    } catch (error) {
      return [{ folder, why: String(error) }];
    }
  });
  made.push(...failed.map(({ folder }) => folder));
  if (failed.length > 0) {
    const said = failed.map(({ folder, why }) => `${folder}: ${why}`);
    throw new Error(`temp folders not removed:\n${said.join("\n")}`);
  }
};
