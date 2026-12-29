import { type ShownWords, shownWords } from "dalbo-brands";
import {
  agentSchema,
  defaultLabelsBlob,
  type FactId,
  factIdSchema,
  type FileText,
  fileTextSchema,
  type OldRow,
} from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { type JsonPath, jsonFilesAt, lineOf, logOf, placedSchema } from "dalbo-store-json";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";

/** An older dalbo's rows as the JSON store's logs hold them, at the tests' root (slice-012c, R8). */

const FILES = jsonFilesAt(JSON_ROOT);

type LogFiles = ReadonlyMap<JsonPath, FileText>;

/** `files` with `text` after what the file at `path` has. */
export const withMore = (files: LogFiles, path: JsonPath, text: FileText): LogFiles =>
  new Map([...files, [path, fileTextSchema.parse(`${files.get(path) ?? ""}${text}`)]]);

/** The files of a store holding `rows`, each in its log, in order. */
export const storeOf = (rows: readonly OldRow[]): LogFiles =>
  rows.reduce<LogFiles>((files, { type, id, author, fields }) => {
    const path = FILES.at(logOf(placedSchema.parse({ ...fields, type })));
    return withMore(files, path, fileTextSchema.parse(lineOf({ ...fields, type, id, author })));
  }, new Map());

/** An older dalbo's message `number`, what it replaces said in it. */
const writtenAt = (number: 1 | 2, replacesSlikId: FactId | null) =>
  rawRowOf("slikWritten", {
    slikNumber: number,
    replacesSlikId,
    atTime: `2026-12-13T10:0${String(number)}:00.000Z`,
  });

const author = agentSchema.parse("cl-vk7");
const FIRST = factIdSchema.parse("A".repeat(22));
const SECOND = factIdSchema.parse("B".repeat(22));

/** Two messages as an older dalbo wrote them, the second in place of the first. */
export const OLD_MESSAGES: readonly OldRow[] = [
  { type: "slikWritten", id: FIRST, author, fields: writtenAt(1, null) },
  { type: "slikWritten", id: SECOND, author, fields: writtenAt(2, FIRST) },
];

/** Each of theirs and its new one, as `facts migrate` says them. */
export const idsNow = async (): Promise<readonly ShownWords[]> => {
  const labelsBlob = await defaultLabelsBlob();
  const by = { runner: author, migration: REWRITES, labelsBlob };
  const { ids } = await rewriteOld(OLD_MESSAGES, by);
  return [...ids].map(([old, now]) => shownWords(`  ${old} is now ${now}`));
};
