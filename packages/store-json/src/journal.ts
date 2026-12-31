import { counted } from "dalbo-brands";
import { z } from "zod";
import { type FactId, type FileText, fileTextSchema, factIdSchema } from "dalbo-facts";
import {
  type LineGiven,
  type LineHeld,
  type LogPath,
  type LogRead,
  lineOf,
  logOf,
  logPathSchema,
  placedSchema,
  readLog,
} from "./logs.ts";

/**
 * The JSON store's journal, pure (slice-003a3, Design 3): a write's rows, each a line, then a last
 * line counting them, so a journal stopped partway, even at a line's end, is told from a whole one;
 * and what replaying one does to the logs.
 */

/** A journal's last line: how many rows are before it. */
const endSchema = z.strictObject({
  rows: counted("a journal's rows before its last line", z.int().nonnegative()),
});

/** A rewrite's journal's last line: how many logs are before it (slice-012c, R8). */
const logsEndSchema = z.strictObject({
  logs: counted("a rewrite's logs before its journal's last line", z.int().nonnegative()),
});

/** A rewrite's journal's line: a log and the whole text it's to hold. */
const wholeSchema = z.strictObject({ log: logPathSchema, text: fileTextSchema });

/** A write's journal: each row's line, then the count. */
export const journalOf = (rows: readonly LineGiven[]): FileText =>
  fileTextSchema.parse(
    `${rows.map((row) => lineOf(row)).join("")}${lineOf({ rows: rows.length })}`,
  );

/**
 * A rewrite's journal (slice-012c, R8; round 7, 23): each log's whole new text, a line each, then
 * the count; replayed by writing each whole, so a replay, or a rerun, writes the same.
 */
export const rewriteJournalOf = (logs: ReadonlyMap<LogPath, FileText>): FileText =>
  fileTextSchema.parse(
    `${[...logs].map(([log, text]) => lineOf({ log, text })).join("")}${lineOf({ logs: logs.size })}`,
  );

/** What a replay does: logs cut back to their last newline, lines appended, the journal's state. */
export interface Replay {
  readonly cuts: readonly { readonly log: LogPath; readonly to: LogRead["length"] }[];
  readonly appends: readonly { readonly log: LogPath; readonly lines: FileText }[];
  /** A rewrite's: each log written whole. */
  readonly wholes: readonly { readonly log: LogPath; readonly text: FileText }[];
  /** false: the journal was torn, nothing of it kept. */
  readonly whole: boolean;
}

const TORN: Replay = { cuts: [], appends: [], wholes: [], whole: false };

/** A line of the journal as a row: read of JSON, so whatever else it has is JSON's. */
const placedLineSchema = placedSchema.catchall(z.json());

/** A row the journal holds, placed and with its id; null when it isn't one. */
const journalRow = (row: LineHeld) => {
  const placed = placedLineSchema.safeParse(row);
  const id = z.looseObject({ id: factIdSchema }).safeParse(row);
  return placed.success && id.success
    ? { log: logOf(placed.data), id: id.data.id, row: placed.data }
    : null;
};

/** The ids a log holds already. */
const idsIn = (read: LogRead | undefined): ReadonlySet<FactId> =>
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

/** A rewrite's journal's logs, when it's whole; null when it's torn or isn't one. */
const wholeTexts = (journal: FileText) => {
  const read = readLog(journal);
  const end = logsEndSchema.safeParse(read.rows.at(-1)?.row);
  if (read.torn !== null || read.bad !== null || !end.success) return null;
  const texts = read.rows.slice(0, -1).map(({ row }) => wholeSchema.safeParse(row));
  if (texts.length !== end.data.logs) return null;
  const whole = texts.flatMap((text) => (text.success ? [text.data] : []));
  return whole.length === texts.length ? whole : null;
};

/**
 * A journal found, replayed (Design 3): whole, each of its rows appended to its log where that
 * log hasn't its id, every torn log cut back first, so a replayed line never joins a torn one;
 * torn, nothing of it kept, since no log was touched before it was whole.
 */
export const replayOf = (journal: FileText, logs: ReadonlyMap<LogPath, LogRead>): Replay => {
  const wholes = wholeTexts(journal);
  if (wholes !== null) return { cuts: [], appends: [], wholes, whole: true };
  const rows = wholeRows(journal);
  if (rows === null) return TORN;
  const byLog = new Map<LogPath, FileText>();
  for (const { log, id, row } of rows) {
    if (!idsIn(logs.get(log)).has(id)) {
      byLog.set(log, fileTextSchema.parse(`${byLog.get(log) ?? ""}${lineOf(row)}`));
    }
  }
  const cuts = [...logs].flatMap(([log, read]) =>
    read.torn === null ? [] : [{ log, to: read.torn.keep }],
  );
  const appends = [...byLog].map(([log, lines]) => ({ log, lines }));
  return { cuts, appends, wholes: [], whole: true };
};
