import { z } from "zod";
import { type FileText, fileTextSchema } from "../../adapters/ports.ts";
import { factIdSchema } from "../schema.ts";
import { type LogPath, type LogRead, lineOf, logOf, placedSchema, readLog } from "./logs.ts";

/**
 * The JSON store's journal, pure (slice-003a3, Design 3): a write's rows, each a line, then a last
 * line counting them, so a journal stopped partway, even at a line's end, is told from a whole one;
 * and what replaying one does to the logs.
 */

/** A journal's last line: how many rows are before it. */
const endSchema = z.strictObject({ rows: z.int().nonnegative() });

/** A write's journal: each row's line, then the count. */
export const journalOf = (rows: readonly object[]): FileText =>
  fileTextSchema.parse(
    `${rows.map((row) => lineOf(row)).join("")}${lineOf({ rows: rows.length })}`,
  );

/** What a replay does: logs cut back to their last newline, lines appended, the journal's state. */
export interface Replay {
  readonly cuts: readonly { readonly log: LogPath; readonly to: number }[];
  readonly appends: readonly { readonly log: LogPath; readonly lines: FileText }[];
  /** false: the journal was torn, nothing of it kept. */
  readonly whole: boolean;
}

const TORN: Replay = { cuts: [], appends: [], whole: false };

/** A row the journal holds, placed and with its id; null when it isn't one. */
const journalRow = (row: unknown) => {
  const placed = placedSchema.safeParse(row);
  const id = z.looseObject({ id: factIdSchema }).safeParse(row);
  return placed.success && id.success
    ? { log: logOf(placed.data), id: id.data.id, row: placed.data }
    : null;
};

/** The ids a log holds already. */
const idsIn = (read: LogRead | undefined): ReadonlySet<string> =>
  new Set(
    (read?.rows ?? []).flatMap(({ row }) => {
      const held = z.looseObject({ id: factIdSchema }).safeParse(row);
      return held.success ? [held.data.id] : [];
    }),
  );

/** The journal's rows, when it's whole: every line read, the last its count; null when it's torn. */
const wholeRows = (journal: FileText) => {
  const read = readLog(journal);
  const end = endSchema.safeParse(read.rows.at(-1)?.row);
  if (read.torn !== null || read.bad !== null || !end.success) return null;
  const rows = read.rows.slice(0, -1).map(({ row }) => journalRow(row));
  if (rows.length !== end.data.rows) return null;
  const placed = rows.filter((row) => row !== null);
  return placed.length === rows.length ? placed : null;
};

/**
 * A journal found, replayed (Design 3): whole, each of its rows appended to its log where that
 * log hasn't its id, every torn log cut back first, so a replayed line never joins a torn one;
 * torn, nothing of it kept, since no log was touched before it was whole.
 */
export const replayOf = (journal: FileText, logs: ReadonlyMap<LogPath, LogRead>): Replay => {
  const rows = wholeRows(journal);
  if (rows === null) return TORN;
  const byLog = new Map<LogPath, string>();
  for (const { log, id, row } of rows) {
    if (!idsIn(logs.get(log)).has(id)) byLog.set(log, `${byLog.get(log) ?? ""}${lineOf(row)}`);
  }
  const cuts = [...logs].flatMap(([log, read]) =>
    read.torn === null ? [] : [{ log, to: read.torn.keep }],
  );
  const appends = [...byLog].map(([log, lines]) => ({ log, lines: fileTextSchema.parse(lines) }));
  return { cuts, appends, whole: true };
};
