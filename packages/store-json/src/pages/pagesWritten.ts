import { type Message, message } from "@optique/core/message";
import type {
  PageFlags,
  PageMade,
  PagePath,
  PageRow,
  PagesOfRows,
  PagesRead,
} from "./pagesOfRows.ts";
import { type STORE_FILES, whyOf } from "dalbo-facts";
import { type FileOps, type JsonPath, jsonPathSchema } from "../fileOps.ts";
import type { JsonFiles } from "../jsonFiles.ts";
import { staleIn, staleSettled } from "./staleNames.ts";

export { staleIn } from "./staleNames.ts";

/**
 * The pages written (slice-003a3, Design 7, cl-rp1's 5): the stale ones and those a write's rows touch, once the store has
 * been let go and under the pages' own lock (slice-033c, Design 13a). One that can't be written is named in
 * `store/pages-stale.jsonl`, and written again by the next write. The facts are kept whatever becomes of a page.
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

/** A hold of the pages' lock: every writer of a page, and of their stale names, is given one, so one written without it doesn't compile (slice-033c). */
export interface PagesHold {
  readonly of: (typeof STORE_FILES)["pagesLock"];
}

interface PageWriting extends Pick<RenderPorts, "ops" | "pages" | "said"> {
  readonly holding: PagesHold;
}

/**
 * One page's text written, synced, if the write check lets it be (`mayWrite`); said by
 * `said` and false, when it isn't.
 */
export const written = async (
  { ops, pages, said }: PageWriting,
  files: JsonFiles,
  { page, text }: PageMade,
): Promise<boolean> => {
  try {
    const present = await ops.read(pageAt(files, page));
    if (present === text) return true;
    if (!pages.mayWrite(page, present)) {
      said(keptWords(page), page);
      return false;
    }
    await ops.writeWhole(pageAt(files, page), text);
    await ops.sync(pageAt(files, page));
    return true;
  } catch (error) {
    said(pageWords(page, error), page);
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
): Promise<readonly PagePath[]> => {
  const { messagePages } = await featureFlags();
  return messagePages ? touched : touched.filter((page) => !pages.flagged(page));
};

/** The rows whose pages are owed, and every row there is, to name them by. */
interface Owing {
  readonly touching: readonly PageRow[];
  readonly rows: readonly PageRow[];
}

/** The pages to write, in order: those named stale, and those these rows touch. */
export const pagesOwed = async (
  ports: PagePorts,
  files: JsonFiles,
  { touching, rows }: Owing,
): Promise<readonly PagePath[]> => {
  const text = await ports.ops.read(files.pagesStale);
  const touched = [...new Set([...staleIn(text), ...ports.pages.touched(touching, rows)])];
  return touched.some((page) => ports.pages.flagged(page)) ? flagged(touched, ports) : touched;
};

/** The pages to make again, from every row there is, by whoever has the pages' lock. */
interface Rewriting {
  readonly holding: PagesHold;
  readonly pages: readonly PagePath[];
  readonly rows: readonly PageRow[];
}

/** A page's text; null for one no row puts there; and false, said, for one that can't be worked out: that page's trouble alone. */
const textOr = (
  read: PagesRead,
  page: PagePath,
  said: PageSaid,
): PageMade["text"] | null | false => {
  try {
    return read.textOf(page);
  } catch (error) {
    said(pageWords(page, error), page);
    return false;
  }
};

/**
 * The pages named, rendered from every row; each one not made or not written said, and named stale for whoever is next.
 * Those, in order.
 */
export const rewritePages = async (
  ports: RenderPorts,
  files: JsonFiles,
  { holding, pages, rows }: Rewriting,
): Promise<readonly PagePath[]> => {
  if (pages.length === 0) return [];
  const refused: PagePath[] = [];
  const read = ports.pages.of(rows);
  for (const page of pages) {
    const text = textOr(read, page, ports.said);
    const done =
      text === null ||
      (text !== false && (await written({ ...ports, holding }, files, { page, text })));
    if (!done) refused.push(page);
  }
  const settled = pages.filter((page) => !refused.includes(page));
  await staleSettled(ports.ops, files, { holding, written: settled, refused });
  return refused;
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
