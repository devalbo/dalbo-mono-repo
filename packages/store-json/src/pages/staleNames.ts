import { z } from "zod";
import { type FileText, fileTextSchema, canonicalJson } from "dalbo-facts";
import type { StaleSettled } from "./sharing.ts";
import { type PagePath, pagePathSchema } from "dalbo-store-interface";
import type { FileOps } from "#src/fileOps.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";

/**
 * The pages named stale, in `store/pages-stale.jsonl` (slice-003a3, Design 7): each named before its facts are
 * appended, its name taken out once it's written, so a page a stopped write left old is written by the next.
 */

const staleLineSchema = z.object({ page: pagePathSchema });

/** The page a line names; none where it isn't JSON, or names none. */
const namedBy = (line: FileText): readonly PagePath[] => {
  try {
    const read = staleLineSchema.safeParse(JSON.parse(line));
    return read.success ? [read.data.page] : [];
  } catch {
    return [];
  }
};

/** The pages `pages-stale.jsonl` names, a line each; a line it can't read, a torn one, left out. */
export const staleIn = (text: FileText | null): readonly PagePath[] =>
  (text ?? "").split("\n").flatMap((line) => namedBy(fileTextSchema.parse(line)));

/** The stale list as `pages` names, synced; removed when there are none. */
export const named = async (
  ops: FileOps,
  files: JsonFiles,
  pages: readonly PagePath[],
): Promise<void> => {
  if (pages.length === 0) {
    await ops.remove(files.pagesStale);
  } else {
    const lines = pages.map((page) => `${canonicalJson({ page })}\n`).join("");
    await ops.writeWhole(files.pagesStale, fileTextSchema.parse(lines));
  }
  await ops.sync(files.pagesStale);
};

/**
 * The names of `written` taken out and `refused` put in, the list read again (slice-033b): a render lets the lock go
 * between its turns, so a write may have named a page since, and that name stays. Nothing written when nothing changes.
 */
export const staleSettled: StaleSettled = async (ops, files, { written, refused }) => {
  const text = await ops.read(files.pagesStale);
  const now = staleIn(text);
  const done = new Set(written);
  const kept = now.filter((page) => !done.has(page));
  const added = refused.filter((page) => !kept.includes(page));
  if (kept.length < now.length || added.length > 0) await named(ops, files, [...kept, ...added]);
};
