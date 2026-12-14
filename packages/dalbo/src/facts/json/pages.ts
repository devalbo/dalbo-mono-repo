import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { type FileText, fileTextSchema } from "../../adapters/ports.ts";
import { parentOf, purposeSubsliceOf } from "../../commands/sliceIds.ts";
import { type SliceView, viewSlices } from "../../commands/sliceView.ts";
import { type SliceId, sliceIdSchema } from "../kinds/brands.ts";
import { FACTS, type FactSchema, type StoredHead, storedHeadSchema } from "../schema.ts";
import { sliceFolderOf } from "./logs.ts";
import { codeSpan, said, valueSaid } from "./pageWords.ts";

/**
 * The JSON store's pages, pure (slice-003a3, Design 7; chosen 4 and 5): a slice's page and
 * `slices.md`, rendered from the rows, headings and lists alone, never tables, so the formatter
 * leaves them as written. Each says it's rendered, and is never edited by hand.
 */

/** A page's path from the JSON store's root: `slices.md`, or `slices/<slice>/slice.md`. */
export const pagePathSchema = defaultBranded("PagePath", z.string().min(1)).schema();
export type PagePath = Inferred<typeof pagePathSchema>;

export const SLICES_PAGE = pagePathSchema.parse("slices.md");

/** A row as a log holds it: its kind, id and author among its fields. */
export type PageRow = Readonly<Record<string, unknown>>;

/** A slice's own page: a purpose subslice's is its slice's, whose folder its rows are in. */
const ownerOf = sliceFolderOf;

/** A slice's parent: its own, or a purpose subslice's slice, which it's a part of (chosen 4). */
const parentIn = (view: SliceView): SliceId | null =>
  view.parent ?? (purposeSubsliceOf(view.slice) === null ? null : parentOf(view.slice));

/** A slice's page, in its folder beside its logs' (Design 7). */
export const slicePageOf = (slice: SliceId): PagePath =>
  pagePathSchema.parse(`slices/${ownerOf(slice)}/slice.md`);

/** The slice a page is, or `slices.md`'s null; undefined for a path that's no page. */
export const pageSliceOf = (page: PagePath): SliceId | null | undefined => {
  if (page === SLICES_PAGE) return null;
  const slice = sliceIdSchema.safeParse(/^slices\/([^/]+)\/slice\.md$/u.exec(page)?.[1]);
  return slice.success && slicePageOf(slice.data) === page ? slice.data : undefined;
};

/** A row's slice, when it's about one. */
const sliceOf = (row: PageRow): SliceId | null => {
  const slice = sliceIdSchema.safeParse(row.sliceId);
  return slice.success ? slice.data : null;
};

/** The pages a write's rows touch: each slice's, and `slices.md` with any. */
export const pagesTouched = (rows: readonly PageRow[]): readonly PagePath[] => {
  const pages = rows.flatMap((row) => {
    const slice = sliceOf(row);
    return slice === null ? [] : [slicePageOf(slice)];
  });
  return pages.length === 0 ? [] : [...new Set(pages), SLICES_PAGE];
};

/** Rows of one kind as its schema reads them, each with its id and author; others left out. */
const ofKind = <F extends FactSchema>(
  rows: readonly PageRow[],
  kind: string,
  schema: F,
): (z.output<F> & StoredHead)[] =>
  rows.flatMap(({ type, ...row }) => {
    if (type !== kind) return [];
    const head = storedHeadSchema.safeParse(row);
    const { id: _id, author: _author, ...fields } = row;
    const parsed = schema.safeParse(fields);
    return head.success && parsed.success
      ? [{ ...parsed.data, id: head.data.id, author: head.data.author }]
      : [];
  });

/** Every slice the rows make, as `slices` shows them. */
const viewsOf = (rows: readonly PageRow[]): readonly SliceView[] =>
  viewSlices({
    sliceAdded: ofKind(rows, "sliceAdded", FACTS.sliceAdded),
    sliceStateSet: ofKind(rows, "sliceStateSet", FACTS.sliceStateSet),
    sliceOwnerSet: ofKind(rows, "sliceOwnerSet", FACTS.sliceOwnerSet),
    sliceStartedOnBranch: ofKind(rows, "sliceStartedOnBranch", FACTS.sliceStartedOnBranch),
  });

const textOf = (lines: readonly string[]): FileText =>
  fileTextSchema.parse(`${lines.join("\n")}\n`);

/** What's known of a slice now, a line a thing. */
const factsKnown = (view: SliceView): readonly string[] => {
  const start = view.started;
  return [
    `- **Name:** ${valueSaid(view.name)}`,
    `- **Parent:** ${valueSaid(parentIn(view))}`,
    `- **State:** ${valueSaid(view.state)}`,
    `- **Owner:** ${valueSaid(view.owner)}`,
    ...(view.note === null ? [] : [`- **Note:** ${said(view.note)}`]),
    start === null
      ? "- **Started:** not yet"
      : `- **Started:** ${start.at}, on ${said(start.branch)} from ${said(start.onto)}`,
    ...(start === null || start.plan === null ? [] : [`- **Plan:** ${said(start.plan.path)}`]),
  ];
};

const LEFT_OUT = new Set(["type", "id", "author", "atTime", "repoId", "sliceId"]);

/** A row as a line: its time, kind, author and id, then each of its fields. */
const rowLine = (row: PageRow): string => {
  const fields = Object.entries(row)
    .filter(([name]) => !LEFT_OUT.has(name))
    .map(([name, value]) => `${name} ${valueSaid(value)}`);
  const id = codeSpan(String(row.id).slice(0, 8));
  const head = `${valueSaid(row.atTime)}, ${valueSaid(row.type)} by ${valueSaid(row.author)} (${id})`;
  return fields.length === 0 ? `- ${head}` : `- ${head}: ${fields.join("; ")}`;
};

/** Oldest first, by time then id: a page's facts, newest last. */
const oldestFirst = (a: PageRow, b: PageRow): number =>
  String(a.atTime).localeCompare(String(b.atTime)) || String(a.id).localeCompare(String(b.id));

/** One slice's part of a page: what's known, then every fact about it, newest last. */
const partOf = (
  slice: SliceId,
  view: SliceView | undefined,
  rows: readonly PageRow[],
  level: string,
): readonly string[] => {
  const lines = rows
    .filter((row) => sliceOf(row) === slice)
    .toSorted(oldestFirst)
    .map((row) => rowLine(row));
  return [
    ...(view === undefined ? [] : [...factsKnown(view), ""]),
    `${level} Facts, newest last`,
    "",
    ...(lines.length === 0 ? ["None yet."] : lines),
  ];
};

/** A slice's page: the slice, then each of its purpose subslices under a heading of its own id. */
export const slicePage = (slice: SliceId, rows: readonly PageRow[]): FileText => {
  const views = viewsOf(rows);
  const view = views.find((each) => each.slice === slice);
  const subslices = [
    ...new Set(
      rows.flatMap((row) => {
        const of = sliceOf(row);
        return of !== null && of !== slice && ownerOf(of) === slice ? [of] : [];
      }),
    ),
  ].toSorted((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const name = view?.name ?? null;
  const title = name === null ? slice : `${slice}: ${said(name)}`;
  return textOf([
    `# ${title}`,
    "",
    `Rendered by dalbo from ${said(`store/slices/${slice}/slice.log.jsonl`)} at each write: never edited by hand.`,
    "",
    ...partOf(slice, view, rows, "##"),
    ...subslices.flatMap((sub) => [
      "",
      `## ${sub}`,
      "",
      ...partOf(
        sub,
        views.find((each) => each.slice === sub),
        rows,
        "###",
      ),
    ]),
  ]);
};

/** A slice's line in `slices.md`, its page linked, then each of its children under it. */
const treeOf = (
  view: SliceView,
  children: ReadonlyMap<SliceId, readonly SliceView[]>,
  depth: number,
): readonly string[] => {
  const what = [view.name, view.state ?? "no state", view.owner ?? "no owner"].map((each) =>
    each === null ? "no name" : said(each),
  );
  const line = `${"  ".repeat(depth)}- [${view.slice}](${slicePageOf(view.slice)}): ${what.join("; ")}`;
  const under = children.get(view.slice) ?? [];
  return [line, ...under.flatMap((child) => treeOf(child, children, depth + 1))];
};

/** `slices.md`: every slice by its parent, its state and owner, as the facts know them now (Design 7). */
export const slicesPage = (rows: readonly PageRow[]): FileText => {
  const views = viewsOf(rows);
  const known = new Set(views.map((view) => view.slice));
  const children = new Map<SliceId, SliceView[]>();
  const under = (view: SliceView): SliceId | null => {
    const parent = parentIn(view);
    return parent !== null && parent !== view.slice && known.has(parent) ? parent : null;
  };
  for (const view of views) {
    const parent = under(view);
    if (parent !== null) children.set(parent, [...(children.get(parent) ?? []), view]);
  }
  const tops = views.filter((view) => under(view) === null);
  return textOf([
    "# Slices",
    "",
    "Rendered by dalbo from the slices' logs, `store/slices/`, at each write: never edited by hand. The order to build them in is `roadmap.md`, kept by hand.",
    "",
    ...(views.length === 0 ? ["No slice yet."] : tops.flatMap((view) => treeOf(view, children, 0))),
  ]);
};

/** A page rendered from the rows; null for a path that's no page. */
export const pageText = (page: PagePath, rows: readonly PageRow[]): FileText | null => {
  const slice = pageSliceOf(page);
  if (slice === undefined) return null;
  return slice === null ? slicesPage(rows) : slicePage(slice, rows);
};
