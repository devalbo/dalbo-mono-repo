import { isBuiltin } from "node:module";
import { posix } from "node:path";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import type { Workspace } from "#src/move/among.ts";
import { type ModuleName, moduleNameSchema, type PackageAt } from "#src/move/packages/packageAt.ts";
import type { Text } from "#src/sweeps/code.ts";
import type { Import } from "./given.ts";

/** What an import reaches, and what it's written as from somewhere else (slice-064b, Design 4). */

/** A file by its path, `./x.ts` or `#src/x.ts`; one of our packages' entries by its name; another's package; or what Node has. */
export type Reached =
  | { readonly is: "path" | "entry"; readonly file: RepoPath }
  | { readonly is: "package"; readonly name: ModuleName }
  | { readonly is: "nodes" };

/** `@a/b/c` is in `@a/b`, and `a/b` in `a`. */
const PACKAGE = /^(?:@[^/]+\/)?[^/]+/u;

const pathIn = (folder: Text, words: Text): Reached => ({
  is: "path",
  file: repoPathSchema.parse(posix.join(folder, words)),
});

/** One by a package's name: an entry of ours, or another's. */
const byName = (words: Text, packages: Workspace["packages"]): Reached => {
  const name = moduleNameSchema.parse(PACKAGE.exec(words)?.[0]);
  const ours = packages.find(({ manifest }) => manifest.name === name);
  const entry = ours?.entries.get(moduleNameSchema.parse(`.${words.slice(name.length)}`));
  return entry === undefined ? { is: "package", name } : { is: "entry", file: entry };
};

/** What an import's words reach from the file they're in. */
export const reachedFrom = (
  { file, words }: Pick<Import, "file" | "words">,
  { packages, homeOf }: Pick<Workspace, "packages" | "homeOf">,
): Reached => {
  if (words.startsWith(".")) return pathIn(posix.dirname(file), words);
  const home = homeOf(file);
  if (words.startsWith("#") && home !== undefined) return pathIn(home.folder, words.slice(1));
  return isBuiltin(words) ? { is: "nodes" } : byName(words, packages);
};

const isBeside = (from: RepoPath, to: RepoPath) => posix.dirname(from) === posix.dirname(to);

/** An import of `to` by a file of the same package, as `pnpm imports:by-name` writes it: by `./` in one folder, and else by the package's name for it. */
export const wordsFor = (from: RepoPath, to: RepoPath, home: PackageAt): Text =>
  isBeside(from, to) ? `./${posix.basename(to)}` : `#${posix.relative(home.folder, to)}`;

/** An import, by a package's file, of one that's in no package, as the root's own configs: by the way there, which is always up first. */
export const wayTo = (from: RepoPath, to: RepoPath): Text =>
  posix.relative(posix.dirname(from), to);
