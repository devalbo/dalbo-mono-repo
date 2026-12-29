import { type FileText, fileTextSchema } from "dalbo-facts";
import { codeSpan, said, valueSaid } from "./pageWords.ts";
import type { SliceNode, SlicePage, SlicePart, SlicesPage } from "#src/pages/slices.ts";

/**
 * The slices' two pages' templates (slice-012c, R7: a typed TypeScript function from a structure
 * to the page's text): headings and lists alone, never tables, so the formatter leaves them as
 * written (slice-003a3, chosen 4 and 5). Each says it's rendered, and is never edited by hand.
 */

/** A line of a page. */
type Line = ReturnType<FileText["slice"]>;

const textOf = (lines: readonly Line[]): FileText => fileTextSchema.parse(`${lines.join("\n")}\n`);

/** What's known of a slice now, a line a thing. */
const knownLines = (known: NonNullable<SlicePart["known"]>): readonly Line[] => [
  `- **Name:** ${valueSaid(known.name)}`,
  `- **Parent:** ${valueSaid(known.parent)}`,
  `- **State:** ${valueSaid(known.state)}`,
  `- **Owner:** ${valueSaid(known.owner)}`,
  ...(known.note === null ? [] : [`- **Note:** ${said(known.note)}`]),
  known.started === null
    ? "- **Started:** not yet"
    : `- **Started:** ${known.started.at}, on ${said(known.started.branch)} from ${said(known.started.onto)}`,
  ...(known.plan === null ? [] : [`- **Plan:** ${said(known.plan)}`]),
];

/** A fact as a line: its time, kind, author and id, then each of its fields. */
const factLine = (fact: SlicePart["facts"][number]): Line => {
  const head = `${valueSaid(fact.at)}, ${valueSaid(fact.type)} by ${valueSaid(fact.author)} (${codeSpan(fact.id)})`;
  const fields = fact.fields.map(({ field, value }) => `${field} ${valueSaid(value)}`);
  return fields.length === 0 ? `- ${head}` : `- ${head}: ${fields.join("; ")}`;
};

/** One slice's part of a page: what's known, then every fact about it, newest last. */
const partLines = (part: SlicePart, level: "##" | "###"): readonly Line[] => [
  ...(part.known === null ? [] : [...knownLines(part.known), ""]),
  `${level} Facts, newest last`,
  "",
  ...(part.facts.length === 0 ? ["None yet."] : part.facts.map((fact) => factLine(fact))),
];

/** A slice's page: the slice, then each of its purpose subslices under a heading of its own id. */
export const slicePageText = (page: SlicePage): FileText => {
  const name = page.part.known?.name ?? null;
  return textOf([
    `# ${name === null ? page.slice : `${page.slice}: ${said(name)}`}`,
    "",
    `Rendered by dalbo from ${said(`store/slices/${page.slice}/slice.log.jsonl`)} at each write: never edited by hand.`,
    "",
    ...partLines(page.part, "##"),
    ...page.subslices.flatMap((sub) => ["", `## ${sub.slice}`, "", ...partLines(sub, "###")]),
  ]);
};

/** A slice's line in `slices.md`, its page linked, then each of its children under it. */
const treeLines = (node: SliceNode, indent: Line): readonly Line[] => {
  const what = [node.name, node.state ?? "no state", node.owner ?? "no owner"].map((each) =>
    each === null ? "no name" : said(each),
  );
  const line = `${indent}- [${node.slice}](${node.page}): ${what.join("; ")}`;
  return [line, ...node.children.flatMap((child) => treeLines(child, `${indent}  `))];
};

/** `slices.md`: every slice by its parent, its state and owner, as the facts know them now (Design 7). */
export const slicesPageText = (page: SlicesPage): FileText =>
  textOf([
    "# Slices",
    "",
    "Rendered by dalbo from the slices' logs, `store/slices/`, at each write: never edited by hand. The order to build them in is `roadmap.md`, kept by hand.",
    "",
    ...(page.slices.length === 0
      ? ["No slice yet."]
      : page.slices.flatMap((node) => treeLines(node, ""))),
  ]);
