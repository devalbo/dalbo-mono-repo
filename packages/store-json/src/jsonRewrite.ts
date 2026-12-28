import { z } from "zod";
import {
  type FileText,
  fileTextSchema,
  type OldRow,
  type Rewrite,
  factIdSchema,
  agentSchema,
} from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { OldRowsRewriter } from "./given.ts";
import type { FileOps } from "./fileOps.ts";
import type { JsonFiles } from "./jsonFiles.ts";
import { readLogs, StoreUnreadable } from "./jsonRead.ts";
import { rewriteJournalOf } from "./journal.ts";
import { replayJournal } from "./jsonWrite.ts";
import { type LogPath, type LogRead, lineOf, logOf, placedSchema } from "./logs.ts";

/**
 * The JSON store's old rows rewritten (slice-012c, R8; round 7, 23), under the lock its caller
 * holds: a journal left replayed first; every line read and checked, an old row as its older kind
 * had it and any other as this dalbo's; the rewrite it is given; then each log it touches
 * written whole through a journal of their whole texts, so a run stopped partway is finished by the
 * next open's replay, and a rerun writes the same. The claim is the caller's to move, after.
 */

const headSchema = z.looseObject({
  type: z.string(),
  id: factIdSchema,
  author: agentSchema.nullable(),
});

/** A log's rows as read, each an old row or this dalbo's. */
interface LogRows {
  readonly log: LogPath;
  readonly rows: readonly OldRow[];
}

/** A line's row, checked: an old row as its kind had it, any other as this dalbo's; or why not. */
const rowOf = (row: unknown, whyNot: OldRowsRewriter["whyNot"]): OldRow | ShownWords => {
  const head = headSchema.safeParse(row);
  if (!head.success)
    return shownWords("not a stored fact: its type, id or author is missing or wrong");
  const { type, id, author, ...fields } = head.data;
  const old = { type, id, author, fields };
  return whyNot(old) ?? old;
};

/** Every log's rows, each line checked; `StoreUnreadable` naming the first that isn't a row. */
const rowsIn = (
  files: JsonFiles,
  logs: ReadonlyMap<LogPath, LogRead>,
  whyNot: OldRowsRewriter["whyNot"],
): readonly LogRows[] =>
  [...logs].map(([log, read]) => {
    const where = files.fromRoot(log);
    if (read.bad !== null)
      throw new StoreUnreadable(files.root, where, read.bad.line, read.bad.why);
    const rows = read.rows.map(({ line, row }) => {
      const found = rowOf(row, whyNot);
      if (typeof found === "string") throw new StoreUnreadable(files.root, where, line, found);
      return found;
    });
    return { log, rows };
  });

/** A row's line, as the logs hold it. */
const lineFor = ({ type, id, author, fields }: OldRow): ReturnType<typeof lineOf> =>
  lineOf({ ...fields, type, id, author });

/** Rows as a log's whole text. */
const textOf = (rows: readonly OldRow[]): FileText =>
  fileTextSchema.parse(rows.map((row) => lineFor(row)).join(""));

/** Each log the rewrite touches, its whole new text: its rows kept, then the rows written into it. */
const textsOf = (logs: readonly LogRows[], rewrite: Rewrite): ReadonlyMap<LogPath, FileText> => {
  const gone = new Set(rewrite.gone);
  const texts = new Map<LogPath, FileText>();
  for (const { log, rows } of logs) {
    if (rows.some(({ id }) => gone.has(id))) {
      const stay = rows.filter(({ id }) => !gone.has(id));
      texts.set(log, textOf(stay));
    }
  }
  const held = new Set(logs.flatMap(({ rows }) => rows.map(({ id }) => id)));
  for (const { fact, id, author } of rewrite.written) {
    if (held.has(id)) continue;
    const log = logOf(placedSchema.parse(fact));
    const text =
      texts.get(log) ?? textOf(logs.filter((one) => one.log === log).flatMap(({ rows }) => rows));
    texts.set(log, fileTextSchema.parse(`${text}${lineOf({ ...fact, id, author })}`));
  }
  return texts;
};

/** The JSON store's old rows rewritten, all or none by its journal; what was rewritten. */
export const rewriteJson = async (
  ops: FileOps,
  files: JsonFiles,
  by: OldRowsRewriter,
): Promise<Rewrite> => {
  const left = await ops.read(files.journal);
  if (left !== null) await replayJournal(ops, files, left, await readLogs(ops, files));
  const logs = rowsIn(files, await readLogs(ops, files), by.whyNot);
  const rewrite = await by.rewrite(logs.flatMap(({ rows }) => rows));
  if (rewrite.gone.length === 0) return rewrite;
  const texts = textsOf(logs, rewrite);
  await ops.writeWhole(files.journal, rewriteJournalOf(texts));
  await ops.sync(files.journal);
  await replayJournal(ops, files, rewriteJournalOf(texts), new Map());
  return rewrite;
};
