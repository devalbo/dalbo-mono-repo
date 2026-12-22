import type { SharedRenderPorts } from "../../../commits/checkpoint.contract.ts";
import { isSlikPage, pagesTouched } from "../../../pages/kinds.ts";
import type { PagePath } from "../../../pages/paths.ts";
import type { JsonFiles } from "../jsonFiles.ts";
import { sameTexts } from "../jsonRead.ts";
import { type RenderDone, rowsOf, textsHeld } from "./pagesShared.ts";
import { pagesToWrite, rewritePages } from "./pagesWritten.ts";

/** What a checkpoint stages by: every page the rows make now, the slik ones only with `sliksPages` on. */
export interface PagesStaged {
  readonly pages: readonly PagePath[];
}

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
    const stale = await pagesToWrite(ports, files, [], []);
    const same = last !== null && sameTexts(texts, last.texts);
    if (same && stale.length === 0) return body({ pages: last.pages });
    const rows = rowsOf(ports, files, texts);
    await rewritePages(ports.ops, files, stale, rows, ports.said);
    if (same) return body({ pages: last.pages });
    const { sliksPages } = await ports.featureFlags();
    return body({ pages: pagesTouched(rows).filter((page) => sliksPages || !isSlikPage(page)) });
  });
