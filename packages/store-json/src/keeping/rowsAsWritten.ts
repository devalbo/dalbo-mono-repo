import { freeText, type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, canonicalJson, factIdSchema } from "dalbo-facts";
import type { RowAsWritten } from "dalbo-store-interface";
import { z } from "zod";
import { eachOnce } from "#src/reading/eachOnce.ts";
import type { FileOps } from "#src/fileOps.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { badLine, readLogs } from "#src/jsonRead.ts";
import { journalFinished } from "#src/writing/jsonWrite.ts";
import type { LogPath, LogRead } from "#src/logs.ts";

/**
 * Every row the logs hold, of whatever kind, as it was written and where (slice-012c, R8; slice-062c, Design 2): under the
 * store's lock, a write that was stopped partway finished first, or its rows would be missed. No row is checked by its kind:
 * whoever asks does that. A line that's no row at all is refused, named.
 */

const headSchema = z
  .object({
    type: freeText("a line's kind, for whoever asked to know or not"),
    id: factIdSchema,
    author: agentSchema.nullable(),
  })
  .catchall(z.json());

type LineRead = LogRead["rows"][number];

const rowAt = (files: JsonFiles, log: LogPath, { line, row }: LineRead): RowAsWritten => {
  const head = headSchema.safeParse(row);
  if (!head.success) {
    const why = shownWords("not a stored fact: its type, id or author is missing or wrong");
    throw badLine(files, { log, line, why });
  }
  const { type, id, author, ...fields } = head.data;
  return { type, id, author, fields, at: { log: files.fromRoot(log), line } };
};

/** One log's rows. */
export interface LogRows {
  readonly log: LogPath;
  readonly rows: readonly RowAsWritten[];
}

export const logsAsWritten = async (
  ops: FileOps,
  files: JsonFiles,
): Promise<readonly LogRows[]> => {
  await journalFinished(ops, files);
  const logs = await readLogs(ops, files);
  return [...logs].map(([log, { bad, rows }]) => {
    if (bad !== null) {
      const why: ShownWords = shownWords(bad.why);
      throw badLine(files, { log, line: bad.line, why });
    }
    return { log, rows: rows.map((row) => rowAt(files, log, row)) };
  });
};

/** Them all, each once however many times its line is there: for a migration to read. What rewrites the logs asks for every line. */
export const rowsOnceIn = async (
  ops: FileOps,
  files: JsonFiles,
): Promise<readonly RowAsWritten[]> => {
  const logs = await logsAsWritten(ops, files);
  return eachOnce(
    logs.flatMap(({ rows }) => rows),
    ({ type, id, author, fields }) => ({ id, says: () => canonicalJson({ type, author, fields }) }),
  );
};
