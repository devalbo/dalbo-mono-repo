import { type Message, message } from "@optique/core/message";
import { z } from "zod";
import { type FactSchema, type FactSchemas, factIdSchema, type StoredHead } from "../schema.ts";
import { agentSchema } from "../sliceSchema.ts";
import type { FileOps, JsonPath } from "./fileOps.ts";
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

/** One log read and checked, its torn line said; `STORE_UNREADABLE` on its first bad line. */
const readOne = async <S extends FactSchemas<S>>(
  ops: FileOps,
  files: JsonFiles,
  schemas: S,
  path: JsonPath,
): Promise<{
  readonly log: LogPath;
  readonly read: LogRead;
  readonly rows: readonly LoggedRow[];
}> => {
  const log = files.logOf(path);
  const read = readLog((await ops.read(path)) ?? files.empty);
  if (read.bad !== null)
    throw new StoreUnreadable(files.root, files.fromRoot(log), read.bad.line, read.bad.why);
  const rows = read.rows.map(({ line, row }) => {
    const found = checked(schemas, row);
    if (typeof found === "string") {
      throw new StoreUnreadable(files.root, files.fromRoot(log), line, found);
    }
    return found;
  });
  return { log, read, rows };
};

/** Every log under `store/` read and checked; each torn last line said, by `said` when given. */
export const readAll = async <S extends FactSchemas<S>>(
  ops: FileOps,
  files: JsonFiles,
  schemas: S,
  said: ((words: Message) => void) | null,
): Promise<StoreRead> => {
  const paths = (await ops.list(files.store)).filter((path) => files.isLog(path));
  const read = await Promise.all(paths.map((path) => readOne(ops, files, schemas, path)));
  for (const { log, read: text } of read) {
    if (text.torn !== null) said?.(tornWords(files.fromRoot(log), text.torn.dropped));
  }
  return {
    logs: new Map(read.map(({ log, read: text }) => [log, text])),
    rows: read.flatMap(({ rows }) => rows),
  };
};
