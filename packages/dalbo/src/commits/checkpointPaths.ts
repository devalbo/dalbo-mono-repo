import type { FilePath } from "../facts/basics/paths.ts";
import { type JsonPath, jsonPathSchema } from "../facts/json/fileOps.ts";
import type { JsonFiles } from "../facts/json/jsonFiles.ts";
import { isSlikPage } from "../pages/kinds.ts";
import { pageSliceOf } from "../pages/paths.ts";
import { type PagePath, pagePathSchema } from "../facts/json/pages/pagesOfRows.ts";
import {
  type ChangedFile,
  type CheckpointPath,
  checkpointPathSchema,
  type MayStage,
} from "./checkpoint.contract.ts";

/**
 * A checkpoint's paths (slice-033b): the JSON store's files named from the top of the repo that holds it, as git names
 * them, and which of them are never committed. Pure.
 */

/** The store's root from the repo's top, with a `/` after it, or nothing when it's the top. */
export const rootFrom = (files: JsonFiles, top: FilePath): string => {
  const under = `${files.root}/`;
  if (!under.startsWith(`${top}/`)) {
    throw new Error(
      `the JSON store's root, ${files.root}, isn't in the repo git gives for it, ${top}`,
    );
  }
  return under.slice(top.length + 1);
};

/** A changed file as the JSON store names it. */
const jsonPathOf = (top: FilePath, name: string): JsonPath =>
  jsonPathSchema.parse(`${top}/${name}`);

/**
 * Whether a changed file may be staged, even inside a folder named: nothing under `store/` but its logs, so never its
 * journal or its stale list; nothing half-written, as a killed `writeWhole` leaves it; and no page in `kept`.
 */
export const mayStage =
  (files: JsonFiles, top: FilePath, kept: ReadonlySet<ChangedFile>): MayStage =>
  (file) => {
    const path = jsonPathOf(top, file);
    if (path.startsWith(`${files.store}/`)) return files.isLog(path);
    if (path.startsWith(`${files.root}/`) && path.endsWith(".writing")) return false;
    return !kept.has(file);
  };

/** Whether a path is one a checkpoint takes anyway: a log, or a page. */
export const isTakenAnyway = (files: JsonFiles, top: FilePath, path: CheckpointPath): boolean => {
  const at = jsonPathOf(top, path);
  if (!at.startsWith(`${files.root}/`)) return false;
  if (at.startsWith(`${files.store}/`)) return files.isLog(at);
  const page = pagePathSchema.parse(at.slice(files.root.length + 1));
  return pageSliceOf(page) !== undefined || isSlikPage(page);
};

/** A page from the repo's top. */
export const pageFrom = (from: string, page: PagePath): CheckpointPath =>
  checkpointPathSchema.parse(`${from}${page}`);

/** What every checkpoint stages: the logs' folder, so a log removed is staged as removed, `by-hand.md`, and the pages. */
export const alwaysStaged = (
  from: string,
  pages: readonly PagePath[],
): readonly CheckpointPath[] => [
  checkpointPathSchema.parse(`${from}store`),
  checkpointPathSchema.parse(`${from}by-hand.md`),
  ...pages.map((page) => pageFrom(from, page)),
];
