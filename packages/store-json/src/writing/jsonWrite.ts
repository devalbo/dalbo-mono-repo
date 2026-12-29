import { shownWords } from "dalbo-brands";
import { type FileText, fileTextSchema, JSONL_FS } from "dalbo-facts";
import { StoreUndoFailedError } from "dalbo-store-interface";
import type { FileOps } from "#src/fileOps.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { journalOf, replayOf } from "#src/journal.ts";
import { readLogs, type StoreRead } from "#src/jsonRead.ts";
import { asRefused } from "./refusedWrite.ts";
import { type LogPath, type LogRead, lineOf, logOf, placedSchema } from "#src/logs.ts";

/**
 * The JSON store's write, all or none (slice-003a3, Design 3 and chosen 1): the journal written
 * whole and synced; each log cut back from a torn line, appended and synced; the journal removed
 * and its folder synced. A failure at any step is undone before the lock goes: each log back to
 * its noted length, the journal removed. Run under the lock alone, as is the replay.
 */

/** What's said where the JSON store's own write failed, and so did its undo: its journal is left, replayed at the next open. */
const MAY_HOLD = shownWords(
  "the JSON store's write failed, and so did its undo: it may hold them after its next open",
);

/** The error thrown then: `thrown` is what stopped the write. */
export const undoFailed = (thrown: unknown): StoreUndoFailedError =>
  new StoreUndoFailedError(JSONL_FS, MAY_HOLD, { cause: thrown });

/** What undoes a write that's done: each log cut back, as it was before it. */
export type Undo = () => Promise<void>;

/** A log as a write found it: where it's cut back to, and whether it was there at all. */
interface Noted {
  readonly log: LogPath;
  readonly lines: FileText;
  readonly before: LogRead | undefined;
}

/** The rows' lines, each log's together, in the order given. */
const byLog = (rows: readonly object[]): Map<LogPath, FileText> => {
  const logs = new Map<LogPath, FileText>();
  for (const row of rows) {
    const log = logOf(placedSchema.parse(row));
    logs.set(log, fileTextSchema.parse(`${logs.get(log) ?? ""}${lineOf(row)}`));
  }
  return logs;
};

/** Each log back as it was: cut to its whole lines, or removed when the write made it; then the journal gone. */
const undoOf =
  (ops: FileOps, files: JsonFiles, noted: readonly Noted[]): Undo =>
  async () => {
    for (const { log, before } of noted) {
      if (before === undefined) await ops.remove(files.at(log));
      else await ops.cutTo(files.at(log), before.length);
      await ops.sync(files.at(log));
    }
    await ops.remove(files.journal);
    await ops.sync(files.journal);
  };

/** The steps, in order, each synced (Design 3). */
const steps = async (
  ops: FileOps,
  files: JsonFiles,
  rows: readonly object[],
  noted: readonly Noted[],
) => {
  await ops.writeWhole(files.journal, journalOf(rows));
  await ops.sync(files.journal);
  for (const { log, lines, before } of noted) {
    if (before !== undefined && before.torn !== null) await ops.cutTo(files.at(log), before.length);
    await ops.append(files.at(log), lines);
    await ops.sync(files.at(log));
  }
  await ops.remove(files.journal);
  await ops.sync(files.journal);
};

/**
 * `rows`, each a line, appended to their logs, all or none; given the store as read under the lock.
 * Its undo, for the trio to take back a write the others refused (chosen 1).
 */
export const appendRows = async (
  ops: FileOps,
  files: JsonFiles,
  read: StoreRead,
  rows: readonly object[],
): Promise<Undo> => {
  const noted = [...byLog(rows)].map(([log, lines]) => ({
    log,
    lines,
    before: read.logs.get(log),
  }));
  const undo = undoOf(ops, files, noted);
  try {
    await steps(ops, files, rows, noted);
  } catch (thrown) {
    const refused = await undo()
      .then(() => asRefused(thrown))
      .catch(() => undoFailed(thrown));
    throw refused;
  }
  // The journal's gone, so it's written again before a log is cut: an undo stopped partway is
  // replayed whole at the next open, never left holding some of them.
  return async () => {
    await ops.writeWhole(files.journal, journalOf(rows));
    await ops.sync(files.journal);
    await undo();
  };
};

/**
 * A journal found, replayed under the lock (Design 3): whole, its rows appended where missing, or a
 * rewrite's logs written whole (slice-012c, R8); torn, dropped.
 */
export const replayJournal = async (
  ops: FileOps,
  files: JsonFiles,
  journal: FileText,
  logs: ReadonlyMap<LogPath, LogRead>,
) => {
  const replay = replayOf(journal, logs);
  for (const { log, to } of replay.cuts) {
    await ops.cutTo(files.at(log), to);
    await ops.sync(files.at(log));
  }
  for (const { log, lines } of replay.appends) {
    await ops.append(files.at(log), lines);
    await ops.sync(files.at(log));
  }
  for (const { log, text } of replay.wholes) {
    await ops.writeWhole(files.at(log), text);
    await ops.sync(files.at(log));
  }
  await ops.remove(files.journal);
  await ops.sync(files.journal);
};

/** A write that was stopped partway, finished: its journal, where one's left, replayed. Its logs are read unchecked, since a rewrite's may hold rows of an older kind (slice-012c, R8). */
export const journalFinished = async (ops: FileOps, files: JsonFiles): Promise<void> => {
  const journal = await ops.read(files.journal);
  if (journal === null) return;
  const logs = await readLogs(ops, files);
  await replayJournal(ops, files, journal, logs);
};
