import { type Message, message } from "@optique/core/message";
import { z } from "zod";
import { fileTextSchema } from "../../adapters/ports.ts";
import { canonicalJson } from "../factId.ts";
import { whyOf } from "../storeWriteError.ts";
import { type FileOps, type JsonPath, jsonPathSchema } from "./fileOps.ts";
import type { JsonFiles } from "./jsonFiles.ts";
import { mayWrite, pagesTouched, pageText } from "../../pages/kinds.ts";
import { type PagePath, pagePathSchema, type PageRow } from "../../pages/paths.ts";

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
 * One page rendered and written, synced, if the write check lets it be (`mayWrite`); said by
 * `said` and false, when it isn't.
 */
const written = async (
  ops: FileOps,
  files: JsonFiles,
  page: PagePath,
  rows: readonly PageRow[],
  said: (words: Message) => void,
): Promise<boolean> => {
  const text = pageText(page, rows);
  if (text === null) return true;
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

/**
 * The pages a write's rows touch named stale, with those stale already, before its facts are
 * appended: so a write stopped anywhere after leaves them for the next. `held` is every row, the
 * write's among them, so a row names a message written before it. Those to write, in order.
 */
export const pagesToWrite = async (
  ops: FileOps,
  files: JsonFiles,
  rows: readonly PageRow[],
  held: readonly PageRow[],
): Promise<readonly PagePath[]> => {
  const stale = staleIn(await ops.read(files.pagesStale));
  const pages = [...new Set([...stale, ...pagesTouched(rows, held)])];
  if (pages.length > stale.length) await named(ops, files, pages);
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
  for (const page of pages) {
    if (!(await written(ops, files, page, rows, said))) left.push(page);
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
