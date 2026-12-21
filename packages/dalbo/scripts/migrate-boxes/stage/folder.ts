import {
  type Context,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "../../../src/adapters/ports.ts";
import { type AgentName, agentNameSchema } from "../../../src/facts/kinds/brands.ts";
import { type StagedRow, stagedRowSchema } from "../migrate.contract.ts";
import type { ReportPaths } from "../rows/reportFile.ts";

/**
 * A staged folder (answer 68): `<author>.rows.jsonl`, the rows a run would write, one a line by key's order (answer
 * 70), and its report beside it, `<author>.jsonl` and its page, as a run's. Every author's staged file is what's
 * "already there" for the next.
 */

const ROWS = ".rows.jsonl";

/** Where an author's staging goes in `folder`: its rows, and its report. */
export const stagedPathsOf = (
  folder: FilePath,
  author: AgentName,
): { readonly rows: FilePath; readonly report: ReportPaths } => ({
  rows: filePathSchema.parse(`${folder}/${author}${ROWS}`),
  report: {
    lines: filePathSchema.parse(`${folder}/${author}.jsonl`),
    page: filePathSchema.parse(`${folder}/${author}.md`),
  },
});

const linesIn = (text: FileText): readonly StagedRow[] =>
  text
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => stagedRowSchema.parse(JSON.parse(line)));

/** Every author's staged rows in `folder`, by author; none where there's no folder. */
export const stagedIn = async (
  ctx: Context,
  folder: FilePath,
): Promise<ReadonlyMap<string, readonly StagedRow[]>> => {
  const staged = new Map<string, readonly StagedRow[]>();
  for (const path of (await ctx.files.list(folder)).filter((each) => each.endsWith(ROWS))) {
    const author = agentNameSchema.parse(path.slice(path.lastIndexOf("/") + 1, -ROWS.length));
    staged.set(String(author), linesIn(await ctx.files.readText(path)));
  }
  return staged;
};

const KIND_ORDER: Readonly<Record<StagedRow["kind"], string>> = {
  message: "0",
  relation: "1",
  seen: "2",
};

/** A row's key as words to order by: writers and words by bytes, numbers as numbers. */
const wordsOf = (row: StagedRow): readonly (string | number)[] => {
  if (row.kind === "message") return [row.key.writer, row.key.number];
  if (row.kind === "relation") {
    const { message, relation, target } = row.key;
    return [message.writer, message.number, relation, target.writer, target.number];
  }
  return [row.key.message.writer, row.key.message.number, row.key.reader];
};

/** A row's place: its kind, then its key's words, each number padded so text order is number order. */
const placeOf = (row: StagedRow): string =>
  [KIND_ORDER[row.kind], ...wordsOf(row)]
    .map((word) => (typeof word === "number" ? String(word).padStart(12, "0") : word))
    .join("\u0000");

/** Staged rows in key's order: messages, relations, then seens, each by its key. */
export const stagedOrdered = (rows: readonly StagedRow[]): readonly StagedRow[] =>
  rows
    .map((row) => ({ row, place: placeOf(row) }))
    .toSorted((a, b) => (a.place === b.place ? 0 : a.place < b.place ? -1 : 1))
    .map(({ row }) => row);

/** Staged rows as their file's text: one a line. */
export const stagedText = (rows: readonly StagedRow[]): FileText =>
  fileTextSchema.parse(rows.map((row) => `${JSON.stringify(row)}\n`).join(""));
