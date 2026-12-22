import { z } from "zod";
import { fileTextSchema } from "../../../adapters/ports.ts";
import type { StaleSettled } from "../../../commits/checkpoint.contract.ts";
import { type PagePath, pagePathSchema } from "../../../pages/paths.ts";
import { canonicalJson } from "../../factId.ts";
import type { FileOps } from "../fileOps.ts";
import type { JsonFiles } from "../jsonFiles.ts";

/**
 * The pages named stale, in `store/pages-stale.jsonl` (slice-003a3, Design 7): each named before its facts are
 * appended, its name taken out once it's written, so a page a stopped write left old is written by the next.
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
  const now = staleIn(await ops.read(files.pagesStale));
  const done = new Set(written);
  const kept = now.filter((page) => !done.has(page));
  const added = refused.filter((page) => !kept.includes(page));
  if (kept.length < now.length || added.length > 0) await named(ops, files, [...kept, ...added]);
};
