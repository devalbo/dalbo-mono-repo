import { type Message, message } from "@optique/core/message";
import { z } from "zod";
import { fileTextSchema } from "../../../adapters/ports.ts";
import { canonicalJson } from "../../factId.ts";
import { whyOf } from "../../storeWriteError.ts";
import { type FileOps, type JsonPath, jsonPathSchema } from "../fileOps.ts";
import type { PageMade } from "../../../commits/checkpoint.contract.ts";
import type { JsonFiles } from "../jsonFiles.ts";
import { readAll, readLogs } from "../jsonRead.ts";
import { replayJournal } from "../jsonWrite.ts";
import { FACTS } from "../../schema.ts";
import {
  isSlikPage,
  mayWrite,
  pagesTouched,
  pageTextFrom,
  rowsRead,
} from "../../../pages/kinds.ts";
import { pagesMade } from "./pagesMade.ts";
import type { WorkspaceConfig } from "../../../workspace/workspaceConfig.ts";
import { type PagePath, pagePathSchema, type PageRow } from "../../../pages/paths.ts";

/**
 * The pages written, after a write's facts, under its lock (slice-003a3, Design 7, cl-rp1's 5): the
 * stale ones and those its rows touch. Each is named in `store/pages-stale.jsonl` before the facts
 * are appended, and the name taken out once it's written, so a page stopped partway, or one that
 * can't be written, is written again by the next write. The facts are kept whatever becomes of a
 * page.
 */

const staleLineSchema = z.object({ page: pagePathSchema });

/** A line as JSON, or nothing where it isn't. */
const jsonOf = (line: string): unknown => {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
};

/** The pages `pages-stale.jsonl` names, a line each; a line it can't read, a torn one, left out. */
export const staleIn = (text: string | null): readonly PagePath[] =>
  (text ?? "").split("\n").flatMap((line) => {
    const read = staleLineSchema.safeParse(jsonOf(line));
    return read.success ? [read.data.page] : [];
  });

/** A page that couldn't be written, said; written at the next write. */
export const pageWords = (page: PagePath, thrown: unknown): Message =>
  message`dalbo: ${page} wasn't written: ${whyOf(thrown)}; the facts are kept, and it's named in store/pages-stale.jsonl to be written at the next write`;

/** Where a page is: under the root, beside `store/`. */
const pageAt = (files: JsonFiles, page: PagePath): JsonPath =>
  jsonPathSchema.parse(`${files.root}/${page}`);

/** The stale list as `pages` names, synced; removed when there are none. */
const named = async (ops: FileOps, files: JsonFiles, pages: readonly PagePath[]): Promise<void> => {
  if (pages.length === 0) {
    await ops.remove(files.pagesStale);
  } else {
    const lines = pages.map((page) => `${canonicalJson({ page })}\n`).join("");
    await ops.writeWhole(files.pagesStale, fileTextSchema.parse(lines));
  }
  await ops.sync(files.pagesStale);
};

/** A page with a file there that dalbo didn't write, said: left as it is, and named stale. */
export const keptWords = (page: PagePath): Message =>
  message`dalbo: ${page} wasn't written: the file there has no "Rendered by dalbo" line, so it's kept by hand and left as it is; the facts are kept, and it's named in store/pages-stale.jsonl`;

/**
 * One page's text written, synced, if the write check lets it be (`mayWrite`); said by
 * `said` and false, when it isn't.
 */
const written = async (
  ops: FileOps,
  files: JsonFiles,
  { page, text }: PageMade,
  said: (words: Message) => void,
): Promise<boolean> => {
  try {
    if (!mayWrite(page, await ops.read(pageAt(files, page)))) {
      said(keptWords(page));
      return false;
    }
    await ops.writeWhole(pageAt(files, page), text);
    await ops.sync(pageAt(files, page));
    return true;
  } catch (thrown) {
    said(pageWords(page, thrown));
    return false;
  }
};

/** What a write's pages are written through: its files, and the flags that say whether slik pages are written. */
export interface PagePorts {
  readonly ops: FileOps;
  readonly featureFlags: WorkspaceConfig["featureFlags"];
}

/**
 * The pages, the slik pages among them only with `sliksPages` on (slice-012f, answer 1): off, a slik fact renders
 * no page, and one named stale before is left for the switch-over's `pages render`.
 */
const flagged = async (
  pages: readonly PagePath[],
  featureFlags: PagePorts["featureFlags"],
): Promise<readonly PagePath[]> =>
  (await featureFlags()).sliksPages ? pages : pages.filter((page) => !isSlikPage(page));

/**
 * The pages a write's rows touch named stale, with those stale already, before its facts are
 * appended: so a write stopped anywhere after leaves them for the next. `held` is every row, the
 * write's among them, so a row names a message written before it. Those to write, in order.
 */
export const pagesToWrite = async (
  { ops, featureFlags }: PagePorts,
  files: JsonFiles,
  rows: readonly PageRow[],
  held: readonly PageRow[],
): Promise<readonly PagePath[]> => {
  const stale = staleIn(await ops.read(files.pagesStale));
  const touched = [...new Set([...stale, ...pagesTouched(rows, held)])];
  const pages = touched.some((page) => isSlikPage(page))
    ? await flagged(touched, featureFlags)
    : touched;
  if (pages.some((page) => !stale.includes(page))) await named(ops, files, pages);
  return pages;
};

/**
 * The pages named, rendered from every row the store holds now, once every store has the facts;
 * each one not written said by `said`, and left named. Those not written, in order.
 */
export const rewritePages = async (
  ops: FileOps,
  files: JsonFiles,
  pages: readonly PagePath[],
  rows: readonly PageRow[],
  said: (words: Message) => void,
): Promise<readonly PagePath[]> => {
  if (pages.length === 0) return [];
  const left: PagePath[] = [];
  const read = rowsRead(rows);
  for (const page of pages) {
    const text = pageTextFrom(page, read);
    if (text !== null && !(await written(ops, files, { page, text }, said))) left.push(page);
  }
  try {
    await named(ops, files, left);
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
  readonly sliksPages: boolean;
}

/** What `pages render` walks through: a write's, and where a page refused is said. */
export interface RenderPorts extends PagePorts {
  readonly said: (words: Message) => void;
}

/**
 * Every page the rows put there rendered again (slice-012c, Design 2, R1: `pages render`), a page a row touches but
 * puts nothing on left out, and the slik pages with `sliksPages` off, the flags always read (slice-012f, answer 1):
 * each one not already what it would write written, by the write check; with `check`, none written, each not current
 * named missing or stale. A page the write check refuses is said, named stale, and found stale. The pages in order,
 * each with what was found.
 */
export const everyPage = async (
  { ops, featureFlags, said }: RenderPorts,
  files: JsonFiles,
  rows: readonly PageRow[],
  check: boolean,
): Promise<PagesFound> => {
  const { sliksPages } = await featureFlags();
  const found: PageOf[] = [];
  const left: PagePath[] = [];
  const pages = pagesMade(rows).filter(({ page }) => sliksPages || !isSlikPage(page));
  for (const { page, text } of pages) {
    const present = await ops.read(pageAt(files, page));
    if (present === text) {
      found.push({ page, found: "current" });
    } else if (check) {
      found.push({ page, found: present === null ? "missing" : "stale" });
    } else if (await written(ops, files, { page, text }, said)) {
      found.push({ page, found: "written" });
    } else {
      left.push(page);
      found.push({ page, found: "stale" });
    }
  }
  if (!check) await named(ops, files, left);
  return { pages: found, sliksPages };
};

/**
 * Every page of the JSON store at `files` rendered again from all it holds, or checked, as
 * `everyPage`: a journal a stopped write left replayed first. Run under the store's lock.
 */
export const everyPageIn = async (
  ports: RenderPorts,
  files: JsonFiles,
  check: boolean,
): Promise<PagesFound> => {
  const { ops, said } = ports;
  const journal = await ops.read(files.journal);
  if (journal !== null) await replayJournal(ops, files, journal, await readLogs(ops, files));
  const read = await readAll(ops, files, FACTS, said);
  const rows = read.rows.map(({ type, stored }) => ({ type, ...stored }));
  return everyPage(ports, files, rows, check);
};
