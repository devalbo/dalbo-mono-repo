/**
 * What the codemods share, passed on from one place: a codemod's shape and its arguments, the
 * workspace's files, paths, packages and calls. Each group's codemods (moves, renames, sweeps)
 * import it alone, never two folders up (the user, 2026-11-24: "Give codemods an entry").
 */

export type { Found, Left } from "#src/calls.ts";
export { callsOf, leftBecause, whereIs } from "#src/calls.ts";
export type { Codemod, FileRemoval, FileWrite } from "#src/codemod.ts";
export type { JsonObject } from "#src/packageDependencies.ts";
export { dependenciesWrite, jsonObjectOf, packageOf } from "#src/packageDependencies.ts";
export { packageFolderOf } from "#src/packageFolders.ts";
export { importPathTo, pathFrom, sourceFileAt } from "#src/paths.ts";
export { filesUnder, isTestFile, sourcesUnder } from "#src/testFiles.ts";
export { argsOf } from "./args.ts";
