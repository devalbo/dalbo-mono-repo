import { type Message, message } from "@optique/core/message";
import type { PageFlags, PageMade, PagePath, PageRow, PagesOfRows } from "./pagesOfRows.ts";
import { whyOf } from "dalbo-facts";
import { type FileOps, type JsonPath, jsonPathSchema } from "../fileOps.ts";
import type { JsonFiles } from "../jsonFiles.ts";
import { named, staleIn } from "./staleNames.ts";

export { staleIn } from "./staleNames.ts";

/**
 * The pages written, after a write's facts, under its lock (slice-003a3, Design 7, cl-rp1's 5): the
 * stale ones and those its rows touch. Each is named in `store/pages-stale.jsonl` before the facts
 * are appended, and the name taken out once it's written, so a page stopped partway, or one that
 * can't be written, is written again by the next write. The facts are kept whatever becomes of a
 * page.
 */

/** Where a page's words go, with the page they're about when they're about one. */
export type PageSaid = (words: Message, page?: PagePath) => void;

/** A page that couldn't be written, said; written at the next write. */
export const pageWords = (page: PagePath, thrown: unknown): Message =>
  message`dalbo: ${page} wasn't written: ${whyOf(thrown)}; the facts are kept, and it's named in store/pages-stale.jsonl to be written at the next write`;

/** Where a page is: under the root, beside `store/`. */
export const pageAt = (files: JsonFiles, page: PagePath): JsonPath =>
  jsonPathSchema.parse(`${files.root}/${page}`);

/** A page with a file there that dalbo didn't write, said: left as it is, and named stale. */
export const keptWords = (page: PagePath): Message =>
  message`dalbo: ${page} wasn't written: the file there has no "Rendered by dalbo" line, so it's kept by hand and left as it is; the facts are kept, and it's named in store/pages-stale.jsonl`;

/** What a write's pages are written through: its files, and the flags that say whether slik pages are written. */
export interface PagePorts {
  readonly ops: FileOps;
  readonly pages: PagesOfRows;
  readonly featureFlags: PageFlags;
}

type PageWriting = Pick<PagePorts, "ops" | "pages">;

/**
 * One page's text written, synced, if the write check lets it be (`mayWrite`); said by
 * `said` and false, when it isn't.
 */
export const written = async (
  { ops, pages }: PageWriting,
  files: JsonFiles,
  { page, text }: PageMade,
  said: PageSaid,
): Promise<boolean> => {
  try {
    if (!pages.mayWrite(page, await ops.read(pageAt(files, page)))) {
      said(keptWords(page), page);
      return false;
    }
    await ops.writeWhole(pageAt(files, page), text);
    await ops.sync(pageAt(files, page));
    return true;
  } catch (thrown) {
    said(pageWords(page, thrown), page);
    return false;
  }
};

/**
 * The pages, the slik pages among them only with `messagePages` on (slice-012f, answer 1): off, a slik fact renders
 * no page, and one named stale before is left for the switch-over's `pages render`.
 */
const flagged = async (
  touched: readonly PagePath[],
  { pages, featureFlags }: PagePorts,
): Promise<readonly PagePath[]> =>
  (await featureFlags()).messagePages ? touched : touched.filter((page) => !pages.flagged(page));

/**
 * The pages a write's rows touch named stale, with those stale already, before its facts are
 * appended: so a write stopped anywhere after leaves them for the next. `held` is every row, the
 * write's among them, so a row names a message written before it. Those to write, in order.
 */
export const pagesToWrite = async (
  ports: PagePorts,
  files: JsonFiles,
  rows: readonly PageRow[],
  held: readonly PageRow[],
): Promise<readonly PagePath[]> => {
  const { ops } = ports;
  const stale = staleIn(await ops.read(files.pagesStale));
  const touched = [...new Set([...stale, ...ports.pages.touched(rows, held)])];
  const pages = touched.some((page) => ports.pages.flagged(page))
    ? await flagged(touched, ports)
    : touched;
  if (pages.some((page) => !stale.includes(page))) await named(ops, files, pages);
  return pages;
};

/**
 * The pages named, rendered from every row the store holds now, once every store has the facts;
 * each one not written said by `said`, and left named. Those not written, in order.
 */
export const rewritePages = async (
  ports: PageWriting,
  files: JsonFiles,
  pages: readonly PagePath[],
  rows: readonly PageRow[],
  said: PageSaid,
): Promise<readonly PagePath[]> => {
  if (pages.length === 0) return [];
  const left: PagePath[] = [];
  const read = ports.pages.of(rows);
  for (const page of pages) {
    const text = read.textOf(page);
    if (text !== null && !(await written(ports, files, { page, text }, said))) left.push(page);
  }
  try {
    await named(ports.ops, files, left);
  } catch (thrown) {
    said(
      message`dalbo: store/pages-stale.jsonl wasn't written: ${whyOf(thrown)}; the facts are kept`,
    );
  }
  return left;
};

/** A page as `pages render` finds it: written, already current, or, checked, missing or stale. */
export type PageFound = "written" | "current" | "missing" | "stale";

/** A page, and what `pages render` found of it. */
export interface PageOf {
  readonly page: PagePath;
  readonly found: PageFound;
}

/** What `pages render` found: each page, and whether the slik pages were rendered or are off (slice-012f, answer 1). */
export interface PagesFound {
  readonly pages: readonly PageOf[];
  readonly messagePages: boolean;
}

/** What `pages render` walks through: a write's, and where a page refused is said. */
export interface RenderPorts extends PagePorts {
  readonly said: PageSaid;
}
