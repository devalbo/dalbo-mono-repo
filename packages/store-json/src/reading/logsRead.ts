import type { FactSchemas, FileText } from "dalbo-facts";
import type { FileOps, JsonPath } from "#src/fileOps.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";
import {
  checkerOf,
  type LoggedRow,
  type ReadAll,
  rowsOnce,
  type StoreRead,
  textsUnder,
  type TornSaid,
  tornSaid,
} from "#src/jsonRead.ts";
import { type LogPath, type LogRead, readLog } from "#src/logs.ts";
import { folderOf } from "./logFolders.ts";
import type { LogsRead } from "./logsNeeded.contract.ts";

/**
 * The two readings of an open store's logs, every one or some kinds' folders alone (slice-070a), checking a log again only
 * when it has changed (slice-036): each log's text is read each time and compared whole with what it was, so nothing another
 * dalbo wrote is missed, and a log whose text is the same gives the rows it gave, whichever reading had it. Only a log that's
 * right is kept, so a bad line refuses every read of its folder. What's kept is never changed.
 */

/** A log as it was last read: its whole text, and what that made. */
interface LogKept {
  readonly text: FileText;
  readonly lines: LogRead;
  readonly rows: readonly LoggedRow[];
}

/** What the logs are read through: the file operations, where they are, and what a torn line is said by. */
interface ReadThrough {
  readonly ops: FileOps;
  readonly files: JsonFiles;
  readonly said: TornSaid;
}

/** Those of `logs` that are under `folders`. */
const under = (
  files: JsonFiles,
  folders: readonly JsonPath[],
  logs: readonly LogPath[],
): readonly LogPath[] =>
  logs.filter((log) => folders.some((folder) => files.at(log).startsWith(`${folder}/`)));

export const logsReadOver = <S extends FactSchemas<S>>(
  { ops, files, said }: ReadThrough,
  schemas: S,
): LogsRead => {
  const checkedIn = checkerOf(files, schemas);
  const kept = new Map<LogPath, LogKept>();
  const readNow = (log: LogPath, text: FileText): LogKept => {
    const last = kept.get(log);
    if (last?.text === text) return last;
    const lines = readLog(text);
    return { text, lines, rows: checkedIn(log, lines) };
  };
  /** The logs under `folders`, read; what was kept of any other is kept still, and of one that's gone from these, forgotten. */
  const readUnder = async (folders: readonly JsonPath[]): Promise<StoreRead> => {
    const texts = await textsUnder(ops, files, folders);
    const read = new Map([...texts].map(([log, text]) => [log, readNow(log, text)]));
    for (const log of under(files, folders, [...kept.keys()])) kept.delete(log);
    for (const [log, now] of read) kept.set(log, now);
    const logs = new Map([...read].map(([log, { lines }]) => [log, lines]));
    tornSaid(files, logs, said);
    return { logs, rows: rowsOnce([...read.values()].flatMap(({ rows }) => rows)) };
  };
  return {
    whole: () => readUnder([files.store]),
    holding: async (kinds) => {
      const folders = new Set(kinds.map((kind) => folderOf(kind)));
      const { rows } = await readUnder([...folders].map((folder) => files.folder(folder)));
      return rows;
    },
  };
};

/** Every log, for whoever reads the store whole and nothing else. */
export const readingAll = <S extends FactSchemas<S>>(
  ops: FileOps,
  files: JsonFiles,
  schemas: S,
  said: TornSaid,
): ReadAll => logsReadOver({ ops, files, said }, schemas).whole;
