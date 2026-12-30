import { type Message, message } from "@optique/core/message";
import { freeText, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
  canonicalJson,
  type FileText,
  type FactSchema,
  type FactSchemas,
  factIdSchema,
  type StoredHead,
  agentSchema,
  filePathSchema,
  type OldRow,
} from "dalbo-facts";
import { type HeldRow, LineUnreadableError } from "dalbo-store-interface";
import { eachOnce } from "#src/reading/eachOnce.ts";
import { foldersOf } from "#src/reading/logFolders.ts";
import type { FileOps, JsonPath } from "./fileOps.ts";
import type { JsonFiles } from "./jsonFiles.ts";
import { type LineHeld, type LogPath, type LogRead, logOf, placedSchema, readLog } from "./logs.ts";

/**
 * The JSON store read whole (slice-003a3, Design 3): every log under `store/`, each line a stored
 * fact its kind's schema takes. A torn last line is dropped and said; a line before it that isn't a
 * valid fact refuses the read, `STORE_UNREADABLE`, never dropped or repaired.
 */

/** A row as a log holds it: its kind, and its fields parsed by its kind's schema, with its id and author. */
export interface LoggedRow {
  readonly type: OldRow["type"];
  readonly stored: Omit<HeldRow, "type"> & StoredHead;
}

/** Every log read: each one's lines, for a write's lengths and torn lines, and every row. */
export interface StoreRead {
  readonly logs: ReadonlyMap<LogPath, LogRead>;
  readonly rows: readonly LoggedRow[];
}

const headSchema = z.looseObject({
  type: freeText("a line's kind, for this dalbo's kinds to know or not"),
  id: factIdSchema,
  author: agentSchema.nullable(),
});

/** A line's row checked: a kind this dalbo knows, every field as its schema has it; or why not. */
const checked = <S extends FactSchemas<S>>(schemas: S, row: LineHeld): LoggedRow | ShownWords => {
  const head = headSchema.safeParse(row);
  if (!head.success)
    return shownWords("not a stored fact: its type, id or author is missing or wrong");
  const { type, id, author, ...fields } = head.data;
  const schema = Object.entries<FactSchema>(schemas).find(([name]) => name === type)?.[1];
  if (schema === undefined) return shownWords(`${type} isn't a kind this dalbo knows`);
  const parsed = schema.safeParse(fields);
  if (!parsed.success) return shownWords(`not a valid ${type}: ${z.prettifyError(parsed.error)}`);
  return { type, stored: { ...parsed.data, id, author } };
};

/** The words a torn last line is said in (Design 3, amended 2026-12-14). */
export const tornWords = (
  log: LineUnreadableError["log"],
  dropped: NonNullable<LogRead["torn"]>["dropped"],
): Message =>
  message`dalbo: ${log}: its last line was torn, a write stopped partway; dropped (${String(dropped)} bytes)`;

/**
 * `said`, each of its words once (Design 3, amended 2026-12-15): a torn line is said once a command,
 * however many times the command reads the log, so one `said` is made once a command and shared.
 */
export const saidOnce = (said: (words: Message) => void): ((words: Message) => void) => {
  const already = new Set<ShownWords>();
  return (words) => {
    const key = shownWords(JSON.stringify(words));
    if (already.has(key)) return;
    already.add(key);
    said(words);
  };
};

/** A line that can't be read: where it is, and why. */
interface BadLine {
  readonly log: LogPath;
  readonly line: LineUnreadableError["line"];
  readonly why: ShownWords;
}

/** A log's line that's no fact, for whoever reads it to refuse (Design 3, amended). */
export const badLine = (
  { root, fromRoot }: JsonFiles,
  { log, line, why }: BadLine,
): LineUnreadableError =>
  new LineUnreadableError(
    { store: "jsonl-fs", root: filePathSchema.parse(root) },
    { log: fromRoot(log), line },
    why,
  );

/** Why a row in a folder that isn't its kind's can't be read (slice-070a, Design 5): a read of its kind alone would miss it. */
const misplaced = ({ fromRoot }: JsonFiles, { type, stored }: LoggedRow): ShownWords => {
  const belongs = fromRoot(logOf(placedSchema.parse({ ...stored, type })));
  return shownWords(
    `${/^[aeiou]/u.test(type) ? "an" : "a"} ${type} belongs in ${belongs}: move it there`,
  );
};

/** A folder's name in a log's path; none, for a log right under `store/`. */
type LogPathPart = ReturnType<LogPath["split"]>[number] | undefined;

/** One log's rows checked, each in its kind's folder; `STORE_UNREADABLE` on its first bad line. */
export const checkerOf = <S extends FactSchemas<S>>(files: JsonFiles, schemas: S) => {
  const folders = foldersOf(schemas);
  const inItsFolder = (
    found: LoggedRow | ShownWords,
    folder: LogPathPart,
  ): LoggedRow | ShownWords =>
    typeof found === "string" || folders.get(found.type) === folder
      ? found
      : misplaced(files, found);
  return (log: LogPath, read: LogRead): readonly LoggedRow[] => {
    if (read.bad !== null) {
      throw badLine(files, { log, line: read.bad.line, why: shownWords(read.bad.why) });
    }
    const [folder] = log.split("/");
    return read.rows.map(({ line, row }) => {
      const found = inItsFolder(checked(schemas, row), folder);
      if (typeof found === "string") throw badLine(files, { log, line, why: found });
      return found;
    });
  };
};

/** Every log's rows, each once. */
export const rowsOnce = (rows: readonly LoggedRow[]): readonly LoggedRow[] =>
  eachOnce(rows, ({ type, stored }) => ({
    id: stored.id,
    says: () => canonicalJson({ type, stored }),
  }));

/** Every log's text, by its log: what's compared to know whether the store has changed (slice-033b). */
export type LogTexts = ReadonlyMap<LogPath, FileText>;

/** Whether two reads of the logs found the same. */
export const sameTexts = (one: LogTexts, other: LogTexts): boolean =>
  one.size === other.size && [...one].every(([log, text]) => other.get(log) === text);

/** Every log under `folders`, its text. */
export const textsUnder = async (
  ops: FileOps,
  files: JsonFiles,
  folders: readonly JsonPath[],
): Promise<LogTexts> => {
  const found = await Promise.all(folders.map((folder) => ops.list(folder)));
  const paths = found.flat().filter((path) => files.isLog(path));
  const all = await Promise.all(
    paths.map(async (path): Promise<[LogPath, FileText]> => {
      const text = await ops.read(path);
      return [files.logOf(path), text ?? files.empty];
    }),
  );
  return new Map(all);
};

/** Every log under `store/`, its text. */
export const logTexts = (ops: FileOps, files: JsonFiles): Promise<LogTexts> =>
  textsUnder(ops, files, [files.store]);

/** Each log's lines, unchecked. */
const linesOf = (texts: LogTexts): ReadonlyMap<LogPath, LogRead> =>
  new Map([...texts].map(([log, text]) => [log, readLog(text)]));

/** What a torn last line is said by; null, and nobody's told. */
export type TornSaid = ((words: Message) => void) | null;

/** Each log's torn last line, said. */
export const tornSaid = (
  files: JsonFiles,
  logs: ReadonlyMap<LogPath, LogRead>,
  said: TornSaid,
): void => {
  for (const [log, read] of logs) {
    if (read.torn !== null) said?.(tornWords(files.fromRoot(log), read.torn.dropped));
  }
};

/** What logs read already are checked by: where they are, and what a torn line is said by. */
interface ReadBy {
  readonly files: JsonFiles;
  readonly said: TornSaid;
}

/** The logs' text, read already, checked; each torn last line said, by `said` when given. */
export const readIn = <S extends FactSchemas<S>>(
  { files, said }: ReadBy,
  schemas: S,
  texts: LogTexts,
): StoreRead => {
  const logs = linesOf(texts);
  const checkedIn = checkerOf(files, schemas);
  const rows = rowsOnce([...logs].flatMap(([log, read]) => checkedIn(log, read)));
  tornSaid(files, logs, said);
  return { logs, rows };
};

/** Every log under `store/` read now and checked, as `readIn`. */
export type ReadAll = () => Promise<StoreRead>;

/** Every log's lines, unchecked: for a journal's replay, which needs each log's ids and torn line alone. */
export const readLogs = async (
  ops: FileOps,
  files: JsonFiles,
): Promise<ReadonlyMap<LogPath, LogRead>> => {
  const texts = await logTexts(ops, files);
  return linesOf(texts);
};
