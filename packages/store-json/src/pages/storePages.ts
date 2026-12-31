import type { LockTiming } from "dalbo-facts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { leftThere } from "#src/pages/leftToPage.ts";
import { type PagesAfterPorts, type ReadForPages, writesAnyLeft } from "#src/pages/pagesAfter.ts";
import type { KeepsPages, PagePath } from "dalbo-store-interface";
import { type RenderDone, renderShared } from "#src/pages/pagesShared.ts";
import { stagingOver } from "#src/pages/pagesStaged.ts";
import type { PageSaid, RenderPorts } from "#src/pages/pagesWritten.ts";
import { SHARED_LOCK, type SharedRenderPorts } from "#src/pages/sharing.ts";

/** What a store does with its pages: every one rendered, staged from, or what's been left (slices 033b and 033c). */

/** What it does them through. */
export interface StorePagesPorts
  extends RenderPorts, Pick<SharedRenderPorts, "stillCurrent">, Pick<PagesAfterPorts, "leftWords"> {
  readonly timing: LockTiming;
}

/** A store's pages, but what a file of its is, which needs none opened. */
export type StorePages = Omit<KeepsPages, "fileIs">;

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
  // What the last render made, for a staging after it.
  const last = new Map<"made", RenderDone["made"]>();
  return {
    everyPage: async (check) => {
      const { found, made } = await renderShared(shared, files, check);
      last.set("made", made);
      return found;
    },
    staging: (body) => stagingOver(shared, files, { last: last.get("made") ?? null, body }),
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
    current(() =>
      ports.timing.part("pages read", async () => {
        const read = await rows();
        const left = await leftThere(ports.ops, files);
        return { rows: read, left };
      }),
    ),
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
