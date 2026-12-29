import { defaultBranded, type Inferred } from "dalbo-brands";
import { type FilePath, JSON_STORE_FILES } from "dalbo-facts";
import {
  type KeepsPages,
  type PagePath,
  pagePathSchema,
  pathFromRootSchema,
} from "dalbo-store-interface";
import { z } from "zod";
import { isSlikPage } from "#src/pages/kinds.ts";
import { pageSliceOf } from "#src/pages/paths.ts";
import {
  type ChangedFile,
  type CheckpointPath,
  checkpointPathSchema,
  type MayStage,
} from "./checkpoint.contract.ts";

/**
 * A checkpoint's paths (slice-033b): the files of the store that keeps its pages, named from the top of the repo that holds
 * it, as git names them, and which of them are never committed. What a file is, the store says (slice-062c, Design 6). Pure.
 */

/** The store's root from the repo's top, with a `/` after it, or nothing when it's the top. */
export const rootFromTopSchema = defaultBranded(
  "RootFromTop",
  z.string().regex(/^(?:[^/].*\/)?$/u, "a folder from the repo's top, a / after it"),
).schema();
export type RootFromTop = Inferred<typeof rootFromTopSchema>;

export const rootFrom = (root: FilePath, top: FilePath): RootFromTop => {
  const under = `${root}/`;
  if (!under.startsWith(`${top}/`)) {
    throw new Error(`the JSON store's root, ${root}, isn't in the repo git gives for it, ${top}`);
  }
  return rootFromTopSchema.parse(under.slice(top.length + 1));
};

/** The store, as a checkpoint's paths ask of it: where its root is, and what each file under it is. */
export interface StoreFiles extends Pick<KeepsPages, "fileIs"> {
  readonly from: RootFromTop;
}

/** A file under the store's root, named from there; null for one that isn't. */
const underRoot = (
  { from }: StoreFiles,
  path: ChangedFile | CheckpointPath,
): Parameters<StoreFiles["fileIs"]>[0] | null =>
  path.startsWith(from) ? pathFromRootSchema.parse(path.slice(from.length)) : null;

/**
 * Whether a changed file may be staged, even inside a folder named: none the store works by, so never its journal, its stale list
 * or one half written, as a killed write leaves it; and no page in `kept`.
 */
export const mayStage =
  (store: StoreFiles, kept: ReadonlySet<ChangedFile>): MayStage =>
  (file) => {
    const at = underRoot(store, file);
    const is = at === null ? "neither" : store.fileIs(at);
    return is === "neither" ? !kept.has(file) : is === "a-log";
  };

/** Whether a path is one a checkpoint takes anyway: a log, or a page. */
export const isTakenAnyway = (store: StoreFiles, path: CheckpointPath): boolean => {
  const at = underRoot(store, path);
  if (at === null) return false;
  const is = store.fileIs(at);
  const page = pagePathSchema.parse(at);
  return is === "neither" ? pageSliceOf(page) !== undefined || isSlikPage(page) : is === "a-log";
};

/** A page from the repo's top. */
export const pageFrom = (from: RootFromTop, page: PagePath): CheckpointPath =>
  checkpointPathSchema.parse(`${from}${page}`);

/** What every checkpoint stages: the logs' folder, so a log removed is staged as removed, `by-hand.md`, and the pages. */
export const alwaysStaged = (
  from: RootFromTop,
  pages: readonly PagePath[],
): readonly CheckpointPath[] => [
  checkpointPathSchema.parse(`${from}${JSON_STORE_FILES.store}`),
  checkpointPathSchema.parse(`${from}by-hand.md`),
  ...pages.map((page) => pageFrom(from, page)),
];
