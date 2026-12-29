import { counted, defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Most } from "#src/limitsApproved/limits.ts";
import { repoPathSchema } from "#src/report.ts";
import type { RepoPath } from "#src/report.ts";

/**
 * folder-sizes' measure (slice-017, Design 3), from bfg-mono-repo's tooling folderSizes/sizes.ts at
 * 7ce6e0d: how many entries, files and folders, each folder under a package's `src/` and `tests/`
 * holds, counted from the files git lists (tracked, or untracked and not ignored), so build output
 * and installs never count. A package is a folder with a listed package.json; the root, anything
 * under a `fixtures/` folder (built to fail checks on purpose) and anything under `archive/` (a
 * snapshot that never changes, which the lint leaves out too) are left out.
 */

/** The folders the limit holds in each package. */
const heldSchema = z.enum(["src", "tests"]);

/** How many files and folders a folder holds. */
const entriesSchema = counted("the entries a folder holds", z.number().int().nonnegative());
export type Entries = Inferred<typeof entriesSchema>;
/** One of them, by its name in the folder. */
const entryNameSchema = defaultBranded("EntryName", z.string().min(1)).schema();
type EntryName = Inferred<typeof entryNameSchema>;

/** One folder, from the repo's root, how many entries it holds, and the most its package allows. */
export interface FolderSize {
  readonly folder: RepoPath;
  readonly entries: Entries;
  readonly limit: Most;
}

/** A package, by its folder, and the most entries a folder of it may hold before it's grouped by subject. */
export interface HeldPackage {
  readonly folder: RepoPath;
  readonly limit: Most;
}

/** Whether `folder` is one the check leaves out: the root, a fixture's, or the archive's. */
const leftOut = (folder: RepoPath): boolean =>
  String(folder) === "." ||
  folder.split("/").includes("fixtures") ||
  folder.split("/")[0] === "archive";

/** The packages among `paths`: each folder holding a package.json, but those left out. */
export const packagesIn = (paths: readonly RepoPath[]): readonly RepoPath[] =>
  paths
    .filter((path) => path === "package.json" || path.endsWith("/package.json"))
    .map((path) => (path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "."))
    .map((folder) => repoPathSchema.parse(folder))
    .filter((folder) => !leftOut(folder));

/** The package `path` is in: the deepest of `packages` holding it. */
const packageOf = (path: RepoPath, packages: readonly HeldPackage[]): HeldPackage | undefined =>
  packages
    .filter(({ folder }) => path.startsWith(`${folder}/`))
    .toSorted((a, b) => b.folder.length - a.folder.length)[0];

/** The held folder `path` is under in `pkg` (its `src/` or `tests/`), if any. */
const heldRootOf = (path: RepoPath, pkg: RepoPath): RepoPath | undefined =>
  heldSchema.options
    .map((held) => repoPathSchema.parse(`${pkg}/${held}`))
    .find((root) => path.startsWith(`${root}/`));

/** One entry of a held folder, and the folder's package's limit. */
interface Held {
  readonly folder: RepoPath;
  readonly entry: EntryName;
  readonly limit: Most;
}

/** `path`'s entry in each folder from `root` down to its own, each at `limit`. */
const entriesOf = (root: RepoPath, path: RepoPath, limit: Most): readonly Held[] => {
  const parts = path.slice(root.length + 1).split("/");
  return parts.map((part, depth) => ({
    folder: repoPathSchema.parse([root, ...parts.slice(0, depth)].join("/")),
    entry: entryNameSchema.parse(part),
    limit,
  }));
};

/**
 * Every held folder among `paths`, from the repo's root, with its entries and its package's limit:
 * `packages` are those `packagesIn(paths)` finds, each with its limit.
 */
export const folderSizesOf = (
  paths: readonly RepoPath[],
  packages: readonly HeldPackage[],
): readonly FolderSize[] => {
  const held = paths.flatMap((path) => {
    const pkg = packageOf(path, packages);
    const root = pkg === undefined ? undefined : heldRootOf(path, pkg.folder);
    return pkg === undefined || root === undefined ? [] : entriesOf(root, path, pkg.limit);
  });
  return [...Map.groupBy(held, ({ folder }) => folder)]
    .flatMap(([folder, all]) =>
      all.slice(0, 1).map(({ limit }) => ({
        folder,
        entries: entriesSchema.parse(new Set(all.map(({ entry }) => entry)).size),
        limit,
      })),
    )
    .toSorted((a, b) => a.folder.localeCompare(b.folder));
};
