import { message, type Message } from "@optique/core/message";
import { STORE_FILES, whyOf } from "dalbo-facts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import {
  anyStillThere,
  type LeftFile,
  leftNames,
  type LeftThere,
  rowsToPage,
  seenTo,
} from "#src/pages/leftToPage.ts";
import type { HeldRow, PagesCameTo } from "dalbo-store-interface";
import {
  type PagesHold,
  pagesOwed,
  type RenderPorts,
  rewritePages,
} from "#src/pages/pagesWritten.ts";

/**
 * A write's last part, once it has let the store go and before its command ends (slice-033c, Design 13a): the pages of
 * every write till now, worked out and written under a lock of their own, so nobody waits for the store meanwhile.
 *
 * **An older page is never written last:** one writes at a time, and reads the logs once it has the pages' lock, so after everyone who
 * wrote before it. Of ten at once, the first does its own, and the second the other nine's.
 */

/** Runs `body` with the pages' lock; thrown, `PagesAfterStoreError`, where this dalbo has the store's. */
export type HoldingPages = <R>(body: (pages: PagesHold) => Promise<R>) => Promise<R>;

/** The pages' lock asked for with the store's in hand: two would wait for each other, so it's a fault in the code. */
export class PagesAfterStoreError extends Error {
  override readonly name = "PagesAfterStoreError";
  constructor() {
    super(
      `the pages' lock comes first: ${STORE_FILES.pagesLock} was asked for with the store's in hand`,
    );
  }
}

/** What's read under the store's lock, for an instant: every write is over then, so each file's rows are all there or, undone or stopped, not at all. */
export interface ReadForPages {
  readonly rows: readonly HeldRow[];
  readonly left: LeftThere;
}

/** What's said where a write's pages couldn't be written, by why: dalbo's, who says it too. */
export type LeftWords = (why: ReturnType<typeof whyOf>) => Message;

export interface PagesAfterPorts extends RenderPorts {
  readonly leftWords: LeftWords;
  readonly holdingPages: HoldingPages;
  /** The store's lock taken, the store still this dalbo's, a stopped write's journal replayed, then the reading. */
  readonly readForPages: (pages: PagesHold) => Promise<ReadForPages>;
}

/** Said before every page is rendered, since whoever writes next pays for it. */
export const EVERY_WORDS = message`dalbo: the store's rows were brought up to date, so every page is rendered again: this write takes longer than most`;

/** The pages' lock, and what was read once it was had. */
interface ReadHeld {
  readonly holding: PagesHold;
  readonly read: ReadForPages;
}

/** The pages of what was read, written, and the files that asked for them taken away. */
export const pagesOf = async (
  ports: RenderPorts,
  files: JsonFiles,
  { holding, read }: ReadHeld,
): Promise<void> => {
  const { rows, left } = read;
  const from = rowsToPage(left, new Set(rows.map(({ id }) => id)));
  if (from === "every") ports.said(EVERY_WORDS);
  const some = from === "every" ? null : new Set(from);
  const touching = some === null ? rows : rows.filter(({ id }) => some.has(id));
  const pages = await pagesOwed(ports, files, { touching, rows });
  await rewritePages(ports, files, { holding, pages, rows });
  await ports.timing.part("pages written", () => seenTo(ports.ops, files, left.keys()));
};

/** The pages of `own`, and whatever else was left by then. */
export const writesPages = async (
  ports: PagesAfterPorts,
  files: JsonFiles,
  own: ReadonlySet<LeftFile>,
): Promise<PagesCameTo> => {
  try {
    const waiting = await anyStillThere(ports.ops, files, own);
    if (!waiting) return "seen-to-by-another";
    return await ports.holdingPages(async (holding) => {
      const still = await ports.timing.part("pages read", () =>
        anyStillThere(ports.ops, files, own),
      );
      if (!still) return "seen-to-by-another";
      const read = await ports.readForPages(holding);
      await pagesOf(ports, files, { holding, read });
      return "written";
    });
  } catch (error) {
    ports.said(ports.leftWords(whyOf(error)));
    return "left-for-the-next";
  }
};

/** Whatever's been left, by a write under a hold it was given, or one that was stopped. */
export const writesAnyLeft = async (
  ports: PagesAfterPorts,
  files: JsonFiles,
): Promise<PagesCameTo> => {
  const names = await leftNames(ports.ops, files);
  return names.length === 0 ? "written" : writesPages(ports, files, new Set(names));
};
