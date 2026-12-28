import type { LockTiming } from "dalbo-facts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { leftThere } from "#src/pages/leftToPage.ts";
import {
  type PagesAfterPorts,
  type PagesCameTo,
  type ReadForPages,
  writesAnyLeft,
} from "#src/pages/pagesAfter.ts";
import type { PagePath } from "#src/pages/pagesOfRows.ts";
import { type RenderDone, renderShared } from "#src/pages/pagesShared.ts";
import { type PagesStaged, stagingOver } from "#src/pages/pagesStaged.ts";
import type { PageSaid, PagesFound, RenderPorts } from "#src/pages/pagesWritten.ts";
import { SHARED_LOCK, type SharedRenderPorts } from "#src/pages/sharing.ts";

/** What a store does with its pages: every one rendered, staged from, or what's been left (slices 033b and 033c). */

/** What it does them through. */
export interface StorePagesPorts extends RenderPorts, Pick<SharedRenderPorts, "stillCurrent"> {
  readonly timing: LockTiming;
}

/** A store's pages, as `JsonStore` says each. */
export interface StorePages {
  /**
   * Every page it holds rendered again, or with `check` only looked at (slice-012c, R1: `pages
   * render`), its lock let go between turns (slice-033b): each page and what was found.
   */
  readonly everyPage: (check: boolean) => Promise<PagesFound>;
  /**
   * The pages of whatever has been left, by a write under a hold it was given: for whoever took that hold, once it has let
   * go. Nothing refuses it (slice-033c, Design 13a).
   */
  readonly pagesLeft: () => Promise<PagesCameTo>;
  /** What a checkpoint does under both locks, once what writes have left is on its pages (slice-033b). */
  readonly staging: <R>(body: (staged: PagesStaged) => Promise<R>) => Promise<R>;
}

/** `said`, a page's words once, whatever they are: one the render and then the staging leave is said once. */
const oncePerPage = (said: RenderPorts["said"]): PageSaid => {
  const spoken = new Set<PagePath>();
  return (words, page) => {
    if (page !== undefined && spoken.has(page)) return;
    if (page !== undefined) spoken.add(page);
    said(words);
  };
};

/** Its pages rendered, and staged from, both locks had for each turn and let go between (slice-033b). */
const pagesFrom = (
  ports: StorePagesPorts,
  files: JsonFiles,
  locking: SharedRenderPorts["locking"],
): Omit<StorePages, "pagesLeft"> => {
  const shared: SharedRenderPorts = {
    ...ports,
    said: oncePerPage(ports.said),
    locking,
    clock: ports.timing.clock,
    sharing: SHARED_LOCK,
  };
  let last: RenderDone["made"] = null;
  return {
    everyPage: async (check) => {
      const { found, made } = await renderShared(shared, files, check);
      last = made;
      return found;
    },
    staging: (body) => stagingOver(shared, files, { last, body }),
  };
};

/** How it takes the store's lock, still current, and the pages'; and its rows, read under the first. */
export interface TakenBy extends Pick<PagesAfterPorts, "holdingPages"> {
  readonly current: <R>(body: () => Promise<R>) => Promise<R>;
  /** Every log read now, one unchanged not checked again, a stopped write's journal replayed before. */
  readonly rows: () => Promise<ReadForPages["rows"]>;
}

/** What its pages are written through once it has let go. */
export const pagesAfterPorts = (
  ports: StorePagesPorts,
  files: JsonFiles,
  { current, holdingPages, rows }: TakenBy,
): PagesAfterPorts & StorePagesPorts => ({
  ...ports,
  holdingPages,
  readForPages: () =>
    current(async () => {
      const read = await rows();
      const left = await leftThere(ports.ops, files);
      return { rows: read, left };
    }),
});

/** All of it, over the two locks. */
export const storePagesOf = (
  after: PagesAfterPorts & StorePagesPorts,
  files: JsonFiles,
  locking: SharedRenderPorts["locking"],
): StorePages => ({
  ...pagesFrom(after, files, locking),
  pagesLeft: () => writesAnyLeft(after, files),
});
