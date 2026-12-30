import { type FactSchemas, type FileText, fileTextSchema } from "dalbo-facts";
import type { Rewriting, RowAsWritten } from "dalbo-store-interface";
import type { FileOps } from "#src/fileOps.ts";
import { rewriteJournalOf } from "#src/journal.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { replayJournal } from "#src/writing/jsonWrite.ts";
import { lineOf, type LogPath, logOf, placedSchema } from "#src/logs.ts";
import { leave } from "#src/pages/leftToPage.ts";
import { type LogRows, logsAsWritten } from "./rowsAsWritten.ts";

/**
 * The JSON store's old rows rewritten (slice-012c, R8; round 7, 23), under the store's lock: each log it touches written whole
 * through a journal of their whole texts, so one stopped partway is finished by whoever reads next, and the same asked
 * again writes the same. What the rows become is `facts migrate`'s to say.
 */

/** Rows as a log's whole text. */
const textOf = (rows: readonly RowAsWritten[]): FileText =>
  fileTextSchema.parse(
    rows.map(({ type, id, author, fields }) => lineOf({ ...fields, type, id, author })).join(""),
  );

type Texts = ReadonlyMap<LogPath, FileText>;

/** What's to go, and what's to be there: whoever runs it is the store's to ask. */
type Becoming<S extends FactSchemas<S>> = Pick<Rewriting<S>, "gone" | "rows">;

/** Each log that loses a row, as it's to be. */
const withoutGone = (logs: readonly LogRows[], gone: ReadonlySet<RowAsWritten["id"]>): Texts =>
  new Map(
    logs
      .filter(({ rows }) => rows.some(({ id }) => gone.has(id)))
      .map(({ log, rows }) => [log, textOf(rows.filter(({ id }) => !gone.has(id)))]),
  );

/** Each log the rewrite touches, its whole new text: its rows kept, then the rows written into it, one there already passed over. */
const textsOf = <S extends FactSchemas<S>>(
  logs: readonly LogRows[],
  { gone, rows: written }: Becoming<S>,
): Texts => {
  const leaving = new Set(gone.map(({ id }) => id));
  const texts = new Map(withoutGone(logs, leaving));
  const held = new Set(logs.flatMap(({ rows }) => rows.map(({ id }) => id)));
  const before = new Map(logs.map(({ log, rows }) => [log, rows]));
  for (const { fact, id, author } of written.filter((row) => !held.has(row.id))) {
    const log = logOf(placedSchema.parse(fact));
    const text = texts.get(log) ?? textOf(before.get(log) ?? []);
    const line = lineOf({ ...fact, id, author });
    texts.set(log, fileTextSchema.parse(`${text}${line}`));
  }
  return texts;
};

/** All or none by its journal. Every page is left to be written before any row is: rows with new ids may be on any. */
export const rewrittenIn = async <S extends FactSchemas<S>>(
  ops: FileOps,
  files: JsonFiles,
  rewriting: Becoming<S>,
): Promise<void> => {
  const logs = await logsAsWritten(ops, files);
  const texts = textsOf(logs, rewriting);
  if (texts.size === 0) return;
  await leave(ops, files, "every");
  const journal = rewriteJournalOf(texts);
  await ops.writeWhole(files.journal, journal);
  await ops.sync(files.journal);
  await replayJournal(ops, files, { journal, logs: new Map() });
};
