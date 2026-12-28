import type { SharedRenderPorts } from "./sharing.ts";
import type { PagePath } from "./pagesOfRows.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { sameTexts } from "#src/jsonRead.ts";
import { type RenderDone, rowsOf, textsHeld } from "./pagesShared.ts";
import { pageAt, pagesOwed } from "./pagesWritten.ts";
import { leftThere } from "./leftToPage.ts";
import { pagesOf } from "./pagesAfter.ts";

/** What a checkpoint stages by: every page the rows make now, the slik ones only with `messagePages` on. */
export interface PagesStaged {
  readonly pages: readonly PagePath[];
  /** Those of `pages` with a file there kept by hand, which dalbo never writes, so never stages of itself. */
  readonly keptAmong: (pages: readonly PagePath[]) => Promise<readonly PagePath[]>;
}

/** The last render, if there's been one, and what's staged under the locks. */
interface StagedFrom<R> {
  readonly last: RenderDone["made"];
  readonly body: (staged: PagesStaged) => Promise<R>;
}

const keptIn =
  ({ ops, pages: { mayWrite } }: SharedRenderPorts, files: JsonFiles): PagesStaged["keptAmong"] =>
  async (pages) => {
    const kept: PagePath[] = [];
    for (const page of pages) {
      if (!mayWrite(page, await ops.read(pageAt(files, page)))) kept.push(page);
    }
    return kept;
  };

/**
 * Under both locks, all that comes before a staging (slice-033b): the store still this dalbo's, a journal replayed, and
 * what writes have left written, so one between its facts and its pages is staged whole (slice-033c, Design 13a); then
 * `body`, the locks still held. The pages are the last render's while the logs are as it read them.
 */
export const stagingOver = <R>(
  ports: SharedRenderPorts,
  files: JsonFiles,
  { last, body }: StagedFrom<R>,
): Promise<R> =>
  ports.locking(async (holding) => {
    const texts = await textsHeld(ports, files);
    const keptAmong = keptIn(ports, files);
    const left = await leftThere(ports.ops, files);
    const stale = await pagesOwed(ports, files, { touching: [], rows: [] });
    const same = last !== null && sameTexts(texts, last.texts);
    if (same && stale.length === 0 && left.size === 0)
      return body({ pages: last.pages, keptAmong });
    const rows = rowsOf(ports, files, texts);
    await pagesOf(ports, files, { holding, read: { rows, left } });
    if (same) return body({ pages: last.pages, keptAmong });
    const { messagePages } = await ports.featureFlags();
    const pages = ports.pages
      .touched(rows, rows)
      .filter((page) => messagePages || !ports.pages.flagged(page));
    return body({ pages, keptAmong });
  });
