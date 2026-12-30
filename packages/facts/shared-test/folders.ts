import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { chmod, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import type { z } from "zod";
import { type FilePath, filePathSchema } from "#src/basics/paths.ts";

/** A test's own folders: made, compared, and made read-only (slice-031b: whichever store is in them). */

/** A folder as a test names it. */
type Folder = z.input<typeof filePathSchema>;

interface Scratch {
  readonly folder: FilePath;
}

/** A folder of its own for a test, inside one of its own, removed at its file's end (slice-022a, A13). */
export const scratchFolder = (): Scratch => {
  const folder = filePathSchema.parse(join(tempFolder("dalbo-test-"), "store"));
  mkdirSync(folder);
  return { folder };
};

/** Every file in a folder, by name: its size, its time and its content's hash, to compare. */
export const snapshot = (folder: Folder): Readonly<Record<Folder, ShownWords>> =>
  Object.fromEntries(
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const path = join(entry.parentPath, entry.name);
        const at = statSync(path);
        const hash = createHash("sha256").update(readFileSync(path)).digest("hex");
        return [
          path.slice(folder.length + 1),
          shownWords(`${String(at.size)} ${String(at.mtimeMs)} ${hash}`),
        ];
      }),
  );

/**
 * A folder and everything in it made read-only, as a full or locked disk refuses a write; gives what
 * makes each writable again, as it was. Evolu's database is encrypted, so no trigger can be put in
 * it: this is how its database is made to fail (slice-003a1, implementation, chosen 7's fallback).
 */
export const readOnly = async (folder: Folder): Promise<() => Promise<void>> => {
  const names = await readdir(folder, { recursive: true });
  const paths = [...names.map((each) => join(folder, each)), folder];
  const modes = await Promise.all(
    paths.map(async (path) => {
      const { mode } = await stat(path);
      return { path, mode };
    }),
  );
  for (const path of paths) {
    await chmod(path, 0o555);
  }
  return async () => {
    for (const { path, mode } of modes.toReversed()) {
      await chmod(path, mode);
    }
  };
};
