import {
  type Context,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "../../../src/adapters/ports.ts";
import type { JsonRoot } from "../../../src/facts/json/jsonFiles.ts";
import type { AgentName } from "../../../src/facts/kinds/brands.ts";
import type { MigrationReportLine } from "../migrate.contract.ts";

/**
 * The report, in the contract's order and where answer 9 puts it: `run`, `counts`, then each message's `header`
 * before its `placed` lines, by writer in byte order then number; `listed` by path, then line; `waiting` by the box
 * waited on, then number; `difference` by path; `unmapped` by path, then line (answer 67). Appended, a JSON line each, to `<JSON root>/sliks/migration/<author>.jsonl`,
 * and its page, the last run's, written beside it.
 */

type Line = MigrationReportLine;
export type Of<K extends Line["kind"]> = Extract<Line, { readonly kind: K }>;

const byBytes = (a: string, b: string): number => (a === b ? 0 : a < b ? -1 : 1);

const ofKind = <K extends Line["kind"]>(lines: readonly Line[], kind: K): Of<K>[] =>
  lines.filter((line): line is Of<K> => line.kind === kind);

/** A message's key for ordering: writer in byte order, then number. */
const messageOrder = (a: Of<"header" | "placed">, b: Of<"header" | "placed">): number =>
  byBytes(a.message.writer, b.message.writer) || a.message.number - b.message.number;

/** The report's lines in the contract's order. */
export const reportOrdered = (lines: readonly Line[]): readonly Line[] => [
  ...ofKind(lines, "run"),
  ...ofKind(lines, "counts"),
  // headers first, then a stable sort: a message's header stays before its placed lines
  ...[...ofKind(lines, "header"), ...ofKind(lines, "placed")].toSorted(messageOrder),
  ...ofKind(lines, "listed").toSorted((a, b) => byBytes(a.path, b.path) || byBytes(a.line, b.line)),
  ...ofKind(lines, "waiting").toSorted(
    (a, b) =>
      byBytes(a.on, b.on) ||
      byBytes(a.message.writer, b.message.writer) ||
      a.message.number - b.message.number,
  ),
  ...ofKind(lines, "difference").toSorted((a, b) => byBytes(a.path, b.path)),
  ...ofKind(lines, "unmapped").toSorted((a, b) => byBytes(a.path, b.path) || a.line - b.line),
];

/** Where an author's report goes: its JSON lines, and its page. */
export const reportPathsOf = (root: JsonRoot, author: AgentName): ReportPaths => ({
  lines: filePathSchema.parse(`${root}/sliks/migration/${author}.jsonl`),
  page: filePathSchema.parse(`${root}/sliks/migration/${author}.md`),
});

type Shown = Of<"header" | "placed" | "listed" | "waiting" | "difference" | "unmapped">;

const said = (line: Shown): string => {
  if (line.kind === "header")
    return `- ${line.message.writer} msg ${String(line.message.number)}: ${line.whole.replaceAll("\n", " ")}`;
  if (line.kind === "placed")
    return `- ${line.message.writer} msg ${String(line.message.number)}, read by ${line.reader} at ${line.at}: ${line.rule}, from "${line.words}"`;
  if (line.kind === "listed") return `- ${line.why}: ${line.path}: ${line.line}`;
  if (line.kind === "waiting")
    return `- on ${line.on}: ${line.message.writer} msg ${String(line.message.number)}`;
  if (line.kind === "difference")
    return `- ${line.why}: ${line.path} (${line.was} as written, ${line.rendered} rendered)`;
  return `- ${line.instead}: ${line.path}:${String(line.line)}: ${JSON.stringify(line.text)}`;
};

const SECTIONS: readonly (readonly [Shown["kind"], string])[] = [
  ["header", "Headers kept whole"],
  ["placed", "Times placed by a rule"],
  ["listed", "Listed"],
  ["waiting", "Waiting"],
  ["difference", "Differences"],
  ["unmapped", "Unmapped, each to be accepted by name"],
];

const COUNTED = [
  "files",
  "rows",
  "written",
  "listed",
  "relationsNamed",
  "relationRows",
  "waiting",
  "inboxLines",
  "linesSeen",
  "seens",
] as const;

/** The page of a run's report: what it ran, its counts, then each kind of line, a section each. */
export const reportPage = (run: Of<"run">, lines: readonly Line[]): FileText => {
  const counts = ofKind(lines, "counts").map(
    (each) => `| ${each.box} | ${COUNTED.map((field) => String(each[field])).join(" | ")} |`,
  );
  const sections = SECTIONS.flatMap(([kind, title]) => {
    const shown = lines
      .filter((line): line is Shown => line.kind === kind)
      .map((line) => said(line));
    return ["", `## ${title}`, "", ...(shown.length === 0 ? ["None."] : shown)];
  });
  return fileTextSchema.parse(
    [
      `# ${run.author}'s migration report`,
      "",
      "Written by the migration script at each run (slice-012f), the last run's: never edited by hand. Every run is in the `.jsonl` beside it.",
      "",
      `**Run:** at ${run.at}, the boxes at commit \`${run.commit}\`.`,
      "",
      `| box | ${COUNTED.join(" | ")} |`,
      `| --- |${" --- |".repeat(COUNTED.length)}`,
      ...counts,
      ...sections,
      "",
    ].join("\n"),
  );
};

/** Where a report's lines and page go: the JSON root's, or a staged folder's (answer 68). */
export interface ReportPaths {
  readonly lines: FilePath;
  readonly page: FilePath;
}

/** Appends the run's lines to its author's report at `paths`, and writes its page. */
export const reportWritten = async (
  ctx: Context,
  paths: ReportPaths,
  run: Of<"run">,
  lines: readonly Line[],
): Promise<void> => {
  await ctx.files.appendText(
    paths.lines,
    fileTextSchema.parse(lines.map((line) => `${JSON.stringify(line)}\n`).join("")),
  );
  await ctx.files.writeText(paths.page, reportPage(run, lines));
};
