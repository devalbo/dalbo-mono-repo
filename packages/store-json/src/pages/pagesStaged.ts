import type { SharedRenderPorts } from "./sharing.ts";
import type { PagePath } from "./pagesOfRows.ts";
import type { JsonFiles } from "../jsonFiles.ts";
import { sameTexts } from "../jsonRead.ts";
import { type RenderDone, rowsOf, textsHeld } from "./pagesShared.ts";
import { pageAt, pagesToWrite, rewritePages } from "./pagesWritten.ts";

/** What a checkpoint stages by: every page the rows make now, the slik ones only with `messagePages` on. */
export interface PagesStaged {
  readonly pages: readonly PagePath[];
  /** Those of `pages` with a file there kept by hand, which dalbo never writes, so never stages of itself. */
  readonly keptAmong: (pages: readonly PagePath[]) => Promise<readonly PagePath[]>;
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
 * Under the lock, all that comes before a staging (slice-033b): the store still this dalbo's, a journal replayed, and
 * the pages named stale written as the next write would, so a write killed between its facts and its pages is staged
 * whole; then `body`, the lock still held. The pages are the last render's while the logs are as it read them.
 */
export const stagingOver = <R>(
  ports: SharedRenderPorts,
  files: JsonFiles,
  last: RenderDone["made"],
  body: (staged: PagesStaged) => Promise<R>,
): Promise<R> =>
  ports.locking(async () => {
    const texts = await textsHeld(ports, files);
    const keptAmong = keptIn(ports, files);
    const stale = await pagesToWrite(ports, files, [], []);
    const same = last !== null && sameTexts(texts, last.texts);
    if (same && stale.length === 0) return body({ pages: last.pages, keptAmong });
    const rows = rowsOf(ports, files, texts);
    await rewritePages(ports, files, stale, rows, ports.said);
    if (same) return body({ pages: last.pages, keptAmong });
    const { messagePages } = await ports.featureFlags();
    const pages = ports.pages
      .touched(rows, rows)
      .filter((page) => messagePages || !ports.pages.flagged(page));
    return body({ pages, keptAmong });
  });
