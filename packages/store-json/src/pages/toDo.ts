import { FACTS } from "dalbo-facts";
import type { HeldRow, PageMade, PagePath, PagesOfRows } from "dalbo-store-interface";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { type LogTexts, logTexts, readIn } from "#src/jsonRead.ts";
import { journalFinished } from "#src/writing/jsonWrite.ts";
import { pageAt, type PageFound } from "./pagesWritten.ts";
import type { SharedRenderPorts } from "./sharing.ts";
import { staleIn } from "./staleNames.ts";

/** What a render has to do: the logs read, the pages they make, and which of those aren't right (slice-033b). */

/**
 * Under the lock: the store asked if it's still this dalbo's, and only then a journal left behind replayed, since one a
 * newer dalbo left reads as torn, and would be dropped with its facts (cl-rp1/245#1); then the logs' text.
 */
export const textsHeld = (
  { ops, stillCurrent, timing }: Pick<SharedRenderPorts, "ops" | "stillCurrent" | "timing">,
  files: JsonFiles,
): Promise<LogTexts> =>
  timing.part("pages read", async () => {
    await stillCurrent();
    await journalFinished(ops, files);
    return logTexts(ops, files);
  });

/** The logs' rows, as pages are made from them; a torn line said. */
const rowsOf = (
  { said }: Pick<SharedRenderPorts, "said">,
  files: JsonFiles,
  texts: LogTexts,
): readonly HeldRow[] =>
  readIn({ files, said }, FACTS, texts).rows.map(({ type, stored }) => ({ type, ...stored }));

/** A render under way: what it goes through, and each page it has written or been refused. */
export interface Rendering {
  readonly ports: SharedRenderPorts;
  readonly files: JsonFiles;
  readonly messagePages: boolean;
  readonly settled: Map<PagePath, PageFound>;
}

/** What's still to do with the pages made, each looked at. */
interface LookedAt {
  /** Those whose file isn't what they'd be, by path. */
  readonly left: readonly PageMade[];
  /** Those named stale and right already: their names are to go (cl-rv1/350#2). */
  readonly right: readonly PagePath[];
}

/** The pages made from the logs as they were, and what's still to do with them. */
export interface ToDo extends LookedAt {
  readonly texts: LogTexts;
  readonly pages: readonly PagePath[];
}

/** Whether a page is rendered at all, by the flags. */
export const shownWith =
  ({ flagged }: PagesOfRows, messagePages: boolean) =>
  (page: PagePath): boolean =>
    messagePages || !flagged(page);

/** `made`, each looked at but those settled already. */
const lookedAt = async (
  { ports, files, settled }: Rendering,
  made: readonly PageMade[],
): Promise<LookedAt> => {
  const text = await ports.ops.read(files.pagesStale);
  const stale = new Set(staleIn(text));
  const left: PageMade[] = [];
  const right: PagePath[] = [];
  for (const each of made.filter(({ page }) => !settled.has(page))) {
    const present = await ports.ops.read(pageAt(files, each.page));
    if (present !== each.text) left.push(each);
    else if (stale.has(each.page)) right.push(each.page);
  }
  return { left, right };
};

/** `rowsOf`, told as reading them: checking every line is most of what reading the logs takes. */
export const rowsRead = (
  ports: Pick<SharedRenderPorts, "said" | "timing">,
  files: JsonFiles,
  texts: LogTexts,
): Promise<readonly HeldRow[]> =>
  ports.timing.part("pages read", () => Promise.resolve(rowsOf(ports, files, texts)));

/** The pages the logs make, and what's still to do with them. */
export const toDoFrom = async (render: Rendering, texts: LogTexts): Promise<ToDo> => {
  const { ports, files, messagePages } = render;
  const shown = shownWith(ports.pages, messagePages);
  const rows = await rowsRead(ports, files, texts);
  const made = await ports.timing.part("pages made", () =>
    Promise.resolve(
      ports.pages
        .of(rows)
        .made()
        .filter(({ page }) => shown(page)),
    ),
  );
  const looked = await ports.timing.part("pages looked up", () => lookedAt(render, made));
  return { texts, pages: made.map(({ page }) => page), ...looked };
};
