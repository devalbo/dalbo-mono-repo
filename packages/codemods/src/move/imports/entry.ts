import { posix } from "node:path";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import { type ModuleName, moduleNameSchema, type PackageAt } from "#src/move/packages/packageAt.ts";
import type { Text } from "#src/sweeps/code.ts";

/** How a file of a package is asked for from outside it: by an entry (slice-064b, Design 5). */

/** An entry that gives names of other files: `src/index.ts`, or `shared-test/index.ts` for what's in that folder. */
export interface Entry {
  readonly name: ModuleName;
  readonly file: RepoPath;
}

export interface AskedFor {
  /** Null where nothing outside may import it. */
  readonly entry: Entry | null;
  /** Whether the file is an entry, by itself. */
  readonly isItself: boolean;
  readonly words: Text;
}

const SHARED = "shared-test";

/** The entry for a file's folder in its package, the one it has or the one it'd be given. */
const givingFor = (by: PackageAt, given: RepoPath): Entry | null => {
  const folder = ["src", SHARED].find((each) => given.startsWith(`${by.folder}/${each}/`));
  if (folder === undefined) return null;
  const name = moduleNameSchema.parse(folder === "src" ? "." : `./${SHARED}`);
  const file = by.entries.get(name) ?? posix.join(by.folder, folder, "index.ts");
  return { name, file: repoPathSchema.parse(file) };
};

/** `.` of `a` is `a`, and its `./made` is `a/made`. */
const wordsOf = (by: PackageAt, name: ModuleName): Text => posix.join(by.manifest.name, name);

export const entryFor = (by: PackageAt, file: RepoPath): AskedFor => {
  const itself = [...by.entries].find(([, each]) => each === file);
  if (itself !== undefined) return { entry: null, isItself: true, words: wordsOf(by, itself[0]) };
  const entry = givingFor(by, file);
  return { entry, isItself: false, words: entry === null ? "" : wordsOf(by, entry.name) };
};
