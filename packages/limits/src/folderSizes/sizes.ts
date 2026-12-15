import type { Most } from "../limits.ts";
import { repoPathSchema } from "../report.ts";
import type { RepoPath } from "../report.ts";

/**
 * folder-sizes' measure (slice-017, Design 3), from bfg-mono-repo's tooling folderSizes/sizes.ts at
 * 7ce6e0d: how many entries, files and folders, each folder under a package's `src/` and `tests/`
 * holds, counted from the files git lists (tracked, or untracked and not ignored), so build output
 * and installs never count. A package is a folder with a listed package.json; the root, anything
 * under a `fixtures/` folder (built to fail checks on purpose) and anything under `archive/` (a
 * snapshot that never changes, which the lint leaves out too) are left out.
 */

/** The folders the limit holds in each package. */
const HELD = ["src", "tests"] as const;

/** One folder, from the repo's root, how many entries it holds, and the most its package allows. */
export interface FolderSize {
  readonly folder: RepoPath;
  readonly entries: number;
  readonly limit: Most;
}

/** A package, by its folder, and the most entries a folder of it may hold before it's grouped by subject. */
export interface HeldPackage {
  readonly folder: RepoPath;
  readonly limit: Most;
}

/** Whether `folder` is one the check leaves out: the root, a fixture's, or the archive's. */
const leftOut = (folder: string): boolean =>
  folder === "." || folder.split("/").includes("fixtures") || folder.split("/")[0] === "archive";

/** The packages among `paths`: each folder holding a package.json, but those left out. */
export const packagesIn = (paths: readonly RepoPath[]): readonly RepoPath[] =>
  paths
    .filter((path) => path === "package.json" || path.endsWith("/package.json"))
    .map((path) => (path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "."))
    .filter((folder) => !leftOut(folder))
    .map((folder) => repoPathSchema.parse(folder));

/** The package `path` is in: the deepest of `packages` holding it. */
const packageOf = (path: RepoPath, packages: readonly HeldPackage[]): HeldPackage | undefined =>
  packages
    .filter(({ folder }) => path.startsWith(`${folder}/`))
    .toSorted((a, b) => b.folder.length - a.folder.length)[0];

/** The held folder `path` is under in `pkg` (its `src/` or `tests/`), if any. */
const heldRootOf = (path: RepoPath, pkg: RepoPath): string | undefined =>
  HELD.map((held) => `${pkg}/${held}`).find((root) => path.startsWith(`${root}/`));

/** A folder's entries as they're found, and its package's limit. */
interface Found {
  readonly entries: Set<string>;
  readonly limit: Most;
}

/** Records `path`'s entry in each folder from `root` down to its own, each at `limit`. */
const recordPath = (children: Map<string, Found>, root: string, path: RepoPath, limit: Most) => {
  let folder = root;
  for (const part of path.slice(root.length + 1).split("/")) {
    const found = children.get(folder) ?? { entries: new Set<string>(), limit };
    found.entries.add(part);
    children.set(folder, found);
    folder = `${folder}/${part}`;
  }
};

/**
 * Every held folder among `paths`, from the repo's root, with its entries and its package's limit:
 * `packages` are those `packagesIn(paths)` finds, each with its limit.
 */
export const folderSizesOf = (
  paths: readonly RepoPath[],
  packages: readonly HeldPackage[],
): readonly FolderSize[] => {
  const children = new Map<string, Found>();
  for (const path of paths) {
    const pkg = packageOf(path, packages);
    const root = pkg === undefined ? undefined : heldRootOf(path, pkg.folder);
    if (pkg !== undefined && root !== undefined) recordPath(children, root, path, pkg.limit);
  }
  return [...children]
    .map(([folder, { entries, limit }]) => ({
      folder: repoPathSchema.parse(folder),
      entries: entries.size,
      limit,
    }))
    .toSorted((a, b) => a.folder.localeCompare(b.folder));
};
