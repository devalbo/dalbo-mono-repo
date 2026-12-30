import { existsSync } from "node:fs";
import { join, posix, relative } from "node:path";
import { type FolderPath, type RepoPath, repoPathSchema } from "dalbo-limits";
import { ModuleResolutionKind, Project, type SourceFile } from "ts-morph";
import { packageFolders } from "./packageFolders.ts";

/**
 * Every package's source as one project, so a use in any of them is seen, whichever folders may change (slice-064a, Designs 2 and 3). From bfg-mono-repo's
 * `workspaceProject` at 7ce6e0de0, which took every `tsconfig.json` under the root. `ts-morph` has TypeScript 6.0 inside: it reads and writes, and our own `tsc` judges.
 */

/** Never read: what's installed or built, and a check's fixtures, which are wrong on purpose. */
const PASSED_BY = ["node_modules", "dist", ".check", "fixtures"];

/** The repo's own options where it has them. */
const emptyProject = (root: FolderPath): Project => {
  const base = join(root, "tsconfig.base.json");
  return existsSync(base)
    ? new Project({ tsConfigFilePath: base, skipAddingFilesFromTsConfig: true })
    : new Project({
        compilerOptions: {
          allowImportingTsExtensions: true,
          lib: ["lib.esnext.d.ts"],
          moduleResolution: ModuleResolutionKind.Bundler,
          noEmit: true,
          strict: true,
        },
      });
};

export const projectAt = (root: FolderPath): Project => {
  const project = emptyProject(root);
  const folders = packageFolders(root).map((folder) => join(root, folder));
  project.addSourceFilesAtPaths([
    ...folders.map((folder) => `${folder}/**/*.{ts,tsx,mts}`),
    ...folders.flatMap((folder) => PASSED_BY.map((name) => `!${folder}/**/${name}/**`)),
  ]);
  return project;
};

/** A source file's path from the root. */
export const pathOf = (root: FolderPath, file: Pick<SourceFile, "getFilePath">): RepoPath =>
  repoPathSchema.parse(relative(root, file.getFilePath()));

export const isThere = (root: FolderPath, path: RepoPath): boolean => existsSync(join(root, path));

/** Whether `path` is `under`, a folder or a file, or in it. */
export const isUnder = (path: RepoPath, under: RepoPath): boolean => {
  const folder = posix.normalize(`${under}/`);
  return folder === "./" || `${path}/`.startsWith(folder);
};
