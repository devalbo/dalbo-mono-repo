import { resolve } from "node:path";
import type { ImportDeclarationStructure, Project, SourceFile } from "ts-morph";
import { specifierTo } from "./subpaths.ts";

/**
 * A codemod's paths, read from the folder the command was run from (slice-208): `pnpm --dir
 * tooling/codemods codemod` runs in tooling/codemods/, so a path typed at the repo's root would
 * otherwise be read from there.
 */

/** Set by pnpm to the folder it was run from, whatever folder it then runs the script in. */
const WORKING_FOLDER_VARIABLE = "INIT_CWD";

/** Where the command's relative paths start: where pnpm was run, else `current`. */
const workingFolderOf = (environment: NodeJS.ProcessEnv, current: string): string => {
  const folder = environment[WORKING_FOLDER_VARIABLE];
  return folder === undefined || folder === "" ? current : folder;
};

/** `path`, read from `workingFolder`, as an absolute path. */
const pathFrom = (workingFolder: string, path: string): string => resolve(workingFolder, path);

/** The workspace's source file at `path`, read from `workingFolder`; refused in one line if none. */
const sourceFileAt = (project: Project, workingFolder: string, path: string): SourceFile => {
  const absolute = pathFrom(workingFolder, path);
  const file = project.getSourceFile(absolute);
  if (file === undefined) {
    throw new Error(`${path} is no source file in the workspace (read as ${absolute})`);
  }
  return file;
};

/**
 * `target` as `file` imports it, keeping the file's own ending (`.ts`): `./` beside it or below,
 * else its package's alias (`#src/…`) where the package's imports map names one, else `../`.
 */
const importPathTo = (
  file: SourceFile,
  target: SourceFile,
): ImportDeclarationStructure["moduleSpecifier"] =>
  specifierTo(file.getProject(), file.getFilePath(), target.getFilePath());

export { importPathTo, pathFrom, sourceFileAt, workingFolderOf };
