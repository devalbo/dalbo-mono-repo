import { z } from "zod";
import { type FileText, fileTextSchema } from "../../adapters/ports.ts";
import {
  isOld,
  type OldRow,
  oldWhy,
  type Rewrite,
  type Rewriter,
  rewriteOld,
} from "../migrating/rewrite.ts";
import { FACTS, factIdSchema } from "../schema.ts";
import { agentSchema } from "../sliceSchema.ts";
import type { FileOps } from "./fileOps.ts";
import type { JsonFiles } from "./jsonFiles.ts";
import { checked, readLogs, StoreUnreadable } from "./jsonRead.ts";
import { rewriteJournalOf } from "./journal.ts";
import { replayJournal } from "./jsonWrite.ts";
import { type LogPath, type LogRead, lineOf, logOf, placedSchema } from "./logs.ts";

/**
 * The JSON store's old rows rewritten (slice-012c, R8; round 7, 23), under the lock its caller
 * holds: a journal left replayed first; every line read and checked, an old row as its older kind
 * had it and any other as this dalbo's; the rewrite (`rewriteOld`); then each log it touches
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
const rowOf = (row: unknown): OldRow | string => {
  const head = headSchema.safeParse(row);
  if (!head.success) return "not a stored fact: its type, id or author is missing or wrong";
  const { type, id, author, ...fields } = head.data;
  const old = { type, id, author, fields };
  if (isOld(old)) return oldWhy(old) ?? old;
  const found = checked(FACTS, row);
  return typeof found === "string" ? found : old;
};

/** Every log's rows, each line checked; `StoreUnreadable` naming the first that isn't a row. */
const rowsIn = (files: JsonFiles, logs: ReadonlyMap<LogPath, LogRead>): readonly LogRows[] =>
  [...logs].map(([log, read]) => {
    const where = files.fromRoot(log);
    if (read.bad !== null)
      throw new StoreUnreadable(files.root, where, read.bad.line, read.bad.why);
    const rows = read.rows.map(({ line, row }) => {
      const found = rowOf(row);
      if (typeof found === "string") throw new StoreUnreadable(files.root, where, line, found);
      return found;
    });
    return { log, rows };
  });

/** A row's line, as the logs hold it. */
const lineFor = ({ type, id, author, fields }: OldRow): string =>
  lineOf({ ...fields, type, id, author });

/** Each log the rewrite touches, its whole new text: its rows kept, then the rows written into it. */
const textsOf = (logs: readonly LogRows[], rewrite: Rewrite): ReadonlyMap<LogPath, FileText> => {
  const gone = new Set<string>(rewrite.gone);
  const texts = new Map<LogPath, string>();
  for (const { log, rows } of logs) {
    if (rows.some(({ id }) => gone.has(id))) {
      texts.set(log, rows.flatMap((row) => (gone.has(row.id) ? [] : [lineFor(row)])).join(""));
    }
  }
  const held = new Set(logs.flatMap(({ rows }) => rows.map(({ id }) => id)));
  for (const { fact, id, author } of rewrite.written) {
    if (held.has(id)) continue;
    const log = logOf(placedSchema.parse(fact));
    const text =
      texts.get(log) ??
      logs
        .find((one) => one.log === log)
        ?.rows.map((row) => lineFor(row))
        .join("");
    texts.set(log, `${text ?? ""}${lineOf({ ...fact, id, author })}`);
  }
  return new Map([...texts].map(([log, text]) => [log, fileTextSchema.parse(text)]));
};

/** The JSON store's old rows rewritten, all or none by its journal; what was rewritten. */
export const rewriteJson = async (
  ops: FileOps,
  files: JsonFiles,
  by: Rewriter,
): Promise<Rewrite> => {
  const left = await ops.read(files.journal);
  if (left !== null) await replayJournal(ops, files, left, await readLogs(ops, files));
  const logs = rowsIn(files, await readLogs(ops, files));
  const rewrite = await rewriteOld(
    logs.flatMap(({ rows }) => rows),
    by,
  );
  if (rewrite.gone.length === 0) return rewrite;
  const texts = textsOf(logs, rewrite);
  await ops.writeWhole(files.journal, rewriteJournalOf(texts));
  await ops.sync(files.journal);
  await replayJournal(ops, files, rewriteJournalOf(texts), new Map());
  return rewrite;
};
