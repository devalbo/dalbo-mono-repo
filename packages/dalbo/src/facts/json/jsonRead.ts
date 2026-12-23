import { type Message, message } from "@optique/core/message";
import { z } from "zod";
import type { FileText } from "../../adapters/ports.ts";
import { type FactSchema, type FactSchemas, factIdSchema, type StoredHead } from "../schema.ts";
import { agentSchema } from "../sliceSchema.ts";
import type { FileOps } from "./fileOps.ts";
import { type JsonFiles, type JsonRoot } from "./jsonFiles.ts";
import { type LogPath, type LogRead, readLog } from "./logs.ts";

/**
 * The JSON store read whole (slice-003a3, Design 3): every log under `store/`, each line a stored
 * fact its kind's schema takes. A torn last line is dropped and said; a line before it that isn't a
 * valid fact refuses the read, `STORE_UNREADABLE`, never dropped or repaired.
 */

/** A log's line that isn't the last and isn't a valid fact: every read refused (Design 3, amended). */
export class StoreUnreadable extends Error {
  /** The JSON store's root, where its `store/` is, for what to do. */
  readonly root: JsonRoot;
  /** The log, from the JSON store's root: `store/slices/slice-1/slice.log.jsonl`. */
  readonly log: string;
  readonly line: number;
  readonly why: string;

  constructor(root: JsonRoot, log: string, line: number, why: string) {
    super(`${log}, line ${String(line)}: ${why}`);
    this.name = "StoreUnreadable";
    this.root = root;
    this.log = log;
    this.line = line;
    this.why = why;
  }
}

/** A row as a log holds it: its kind, and its fields parsed by its kind's schema, with its id and author. */
export interface LoggedRow {
  readonly type: string;
  readonly stored: Readonly<Record<string, unknown>> & StoredHead;
}

/** Every log read: each one's lines, for a write's lengths and torn lines, and every row. */
export interface StoreRead {
  readonly logs: ReadonlyMap<LogPath, LogRead>;
  readonly rows: readonly LoggedRow[];
}

const headSchema = z.looseObject({
  type: z.string(),
  id: factIdSchema,
  author: agentSchema.nullable(),
});

/** The schema of a kind, by its name; undefined when this dalbo has no such kind. */
const schemaOf = <S extends FactSchemas<S>>(schemas: S, type: string): FactSchema | undefined =>
  Object.entries<FactSchema>(schemas).find(([name]) => name === type)?.[1];

/** A line's row checked: a kind this dalbo knows, every field as its schema has it; or why not. */
const checked = <S extends FactSchemas<S>>(schemas: S, row: unknown): LoggedRow | string => {
  const head = headSchema.safeParse(row);
  if (!head.success) return "not a stored fact: its type, id or author is missing or wrong";
  const { type, id, author, ...fields } = head.data;
  const schema = schemaOf(schemas, type);
  if (schema === undefined) return `${type} isn't a kind this dalbo knows`;
  const parsed = schema.safeParse(fields);
  if (!parsed.success) return `not a valid ${type}: ${z.prettifyError(parsed.error)}`;
  return { type, stored: { ...parsed.data, id, author } };
};

/** The words a torn last line is said in (Design 3, amended 2026-12-14). */
export const tornWords = (log: string, dropped: number): Message =>
  message`dalbo: ${log}: its last line was torn, a write stopped partway; dropped (${String(dropped)} bytes)`;

/**
 * `said`, each of its words once (Design 3, amended 2026-12-15): a torn line is said once a command,
 * however many times the command reads the log, so one `said` is made once a command and shared.
 */
export const saidOnce = (said: (words: Message) => void): ((words: Message) => void) => {
  const already = new Set<string>();
  return (words) => {
    const key = JSON.stringify(words);
    if (already.has(key)) return;
    already.add(key);
    said(words);
  };
};

/** One log's rows checked; `STORE_UNREADABLE` on its first bad line. */
const checkedIn = <S extends FactSchemas<S>>(
  files: JsonFiles,
  schemas: S,
  log: LogPath,
  read: LogRead,
): readonly LoggedRow[] => {
  if (read.bad !== null)
    throw new StoreUnreadable(files.root, files.fromRoot(log), read.bad.line, read.bad.why);
  return read.rows.map(({ line, row }) => {
    const found = checked(schemas, row);
    if (typeof found === "string") {
      throw new StoreUnreadable(files.root, files.fromRoot(log), line, found);
    }
    return found;
  });
};

/** Every log's text, by its log: what's compared to know whether the store has changed (slice-033b). */
export type LogTexts = ReadonlyMap<LogPath, FileText>;

/** Whether two reads of the logs found the same. */
export const sameTexts = (one: LogTexts, other: LogTexts): boolean =>
  one.size === other.size && [...one].every(([log, text]) => other.get(log) === text);

/** Every log under `store/`, its text. */
export const logTexts = async (ops: FileOps, files: JsonFiles): Promise<LogTexts> => {
  const paths = (await ops.list(files.store)).filter((path) => files.isLog(path));
  return new Map(
    await Promise.all(
      paths.map(async (path): Promise<[LogPath, FileText]> => [
        files.logOf(path),
        (await ops.read(path)) ?? files.empty,
      ]),
    ),
  );
};

/** Each log's lines, unchecked. */
const linesOf = (texts: LogTexts): ReadonlyMap<LogPath, LogRead> =>
  new Map([...texts].map(([log, text]) => [log, readLog(text)]));

/** Each log's torn last line, said. */
const tornSaid = (
  files: JsonFiles,
  logs: ReadonlyMap<LogPath, LogRead>,
  said: ((words: Message) => void) | null,
): void => {
  for (const [log, read] of logs) {
    if (read.torn !== null) said?.(tornWords(files.fromRoot(log), read.torn.dropped));
  }
};

/** The logs' text, read already, checked; each torn last line said, by `said` when given. */
export const readIn = <S extends FactSchemas<S>>(
  files: JsonFiles,
  schemas: S,
  texts: LogTexts,
  said: ((words: Message) => void) | null,
): StoreRead => {
  const logs = linesOf(texts);
  const rows = [...logs].flatMap(([log, read]) => checkedIn(files, schemas, log, read));
  tornSaid(files, logs, said);
  return { logs, rows };
};

/** A log as it was last read: its whole text, and what that made. */
interface LogKept {
  readonly text: FileText;
  readonly lines: LogRead;
  readonly rows: readonly LoggedRow[];
}

/** Every log under `store/` read now and checked, as `readIn`. */
export type ReadAll = () => Promise<StoreRead>;

/**
 * `ReadAll` for one open store, checking a log again only when it has changed (slice-036): every log's text is read each
 * time and compared whole with what it was, so nothing another dalbo wrote is missed, and a log whose text is the same
 * gives the rows it gave. Only a log that's right is kept, so a bad line refuses every read. What's kept is never changed.
 */
export const readingAll = <S extends FactSchemas<S>>(
  ops: FileOps,
  files: JsonFiles,
  schemas: S,
  said: ((words: Message) => void) | null,
): ReadAll => {
  let kept: ReadonlyMap<LogPath, LogKept> = new Map();
  const readNow = (log: LogPath, text: FileText): LogKept => {
    const last = kept.get(log);
    if (last?.text === text) return last;
    const lines = readLog(text);
    return { text, lines, rows: checkedIn(files, schemas, log, lines) };
  };
  return async () => {
    const texts = await logTexts(ops, files);
    const read = new Map([...texts].map(([log, text]) => [log, readNow(log, text)]));
    kept = read;
    const logs = new Map([...read].map(([log, { lines }]) => [log, lines]));
    tornSaid(files, logs, said);
    return { logs, rows: [...read.values()].flatMap(({ rows }) => rows) };
  };
};

/** Every log's lines, unchecked: for a journal's replay, which needs each log's ids and torn line alone. */
export const readLogs = async (
  ops: FileOps,
  files: JsonFiles,
): Promise<ReadonlyMap<LogPath, LogRead>> => linesOf(await logTexts(ops, files));
