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

/** The entry for a folder of a package, the one it has or the one it'd be given. */
const givingFor = (by: PackageAt, folder: Text): Entry | null => {
  if (folder !== "src" && folder !== SHARED) return null;
  const name = moduleNameSchema.parse(folder === "src" ? "." : `./${SHARED}`);
  const file = by.entries.get(name) ?? posix.join(by.folder, folder, "index.ts");
  return { name, file: repoPathSchema.parse(file) };
};

/** `.` of `a` is `a`, and its `./made` is `a/made`. */
const wordsOf = (by: PackageAt, name: ModuleName): Text =>
  posix.join(by.manifest.name ?? by.folder, name);

export const entryFor = (by: PackageAt, file: RepoPath): AskedFor => {
  const itself = [...by.entries].find(([, each]) => each === file);
  if (itself !== undefined) return { entry: null, isItself: true, words: wordsOf(by, itself[0]) };
  const [folder] = posix.relative(by.folder, file).split("/");
  const entry = givingFor(by, folder ?? "");
  return { entry, isItself: false, words: entry === null ? "" : wordsOf(by, entry.name) };
};
