import { counted, defaultBranded, type Inferred, shownWords, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import {
  parentOf,
  purposeSubsliceOf,
  branchNameSchema,
  noteFreeTextSchema,
  type SliceId,
  sliceIdSchema,
  sliceNameSchema,
  timestampSchema,
  FACTS,
  type DalboFacts,
  type FactType,
  type FieldValue,
  type FactSchema,
  type StoredHead,
  storedHeadSchema,
  agentSchema,
  planPathSchema,
  sliceStateSchema,
} from "dalbo-facts";
import { type SliceView, viewSlices } from "#src/commands/sliceView.ts";
import { ownerOf, slicePageOf, sliceOf } from "./paths.ts";
import { type PageRow, pagePathSchema } from "dalbo-store-interface";

/**
 * The slices' two pages as query functions (slice-012c, Design 2, moved from `facts/json/pages.ts`):
 * from the rows to a typed structure under its zod schema, never text; the templates write the
 * text (`templates/slices.ts`, R7).
 */

/** A row's id as a page shows it, its first eight characters. */
export const shownIdSchema = defaultBranded("ShownId", z.string()).schema();
/** A field's name as a row holds it, whatever its kind. */
export const rowFieldSchema = defaultBranded("RowField", z.string()).schema();

/** A field's value on its way to a page: what it holds, its text not looked at. */
const fieldShownSchema = z.union([
  shownWordsSchema,
  counted("a field's number", z.number()),
  z.boolean(),
  z.null(),
]);
const shownOf = (value: FieldValue | undefined): Inferred<typeof fieldShownSchema> =>
  typeof value === "string" ? shownWords(value) : (value ?? null);

/** What's known of a slice now. */
export const sliceKnownSchema = z.strictObject({
  name: sliceNameSchema.nullable(),
  parent: sliceIdSchema.nullable(),
  state: sliceStateSchema.nullable(),
  owner: agentSchema.nullable(),
  note: noteFreeTextSchema.nullable(),
  started: z
    .strictObject({ at: timestampSchema, branch: branchNameSchema, onto: branchNameSchema })
    .nullable(),
  plan: planPathSchema.nullable(),
});

/** A fact as a page lists it: its time, kind, author and id, then each of its other fields. */
export const factShownSchema = z.strictObject({
  at: fieldShownSchema,
  type: fieldShownSchema,
  author: fieldShownSchema,
  id: shownIdSchema,
  fields: z.array(z.strictObject({ field: rowFieldSchema, value: fieldShownSchema })),
});

/** One slice's part of its page: what's known, when it was added, then its facts, oldest first. */
export const slicePartSchema = z.strictObject({
  slice: sliceIdSchema,
  known: sliceKnownSchema.nullable(),
  facts: z.array(factShownSchema),
});

/** A slice's page: its own part, then each purpose subslice's, in order. */
export const slicePageSchema = z.strictObject({
  slice: sliceIdSchema,
  part: slicePartSchema,
  subslices: z.array(slicePartSchema),
});
export type SlicePage = Inferred<typeof slicePageSchema>;
export type SlicePart = Inferred<typeof slicePartSchema>;

/** A slice in `slices.md`'s tree, its page, and its children under it. */
export interface SliceNode {
  readonly slice: SliceId;
  readonly page: Inferred<typeof pagePathSchema>;
  readonly name: Inferred<typeof sliceNameSchema> | null;
  readonly state: Inferred<typeof sliceStateSchema> | null;
  readonly owner: Inferred<typeof agentSchema> | null;
  readonly children: readonly SliceNode[];
}
export const sliceNodeSchema: z.ZodType<SliceNode> = z.strictObject({
  slice: sliceIdSchema,
  page: pagePathSchema,
  name: sliceNameSchema.nullable(),
  state: sliceStateSchema.nullable(),
  owner: agentSchema.nullable(),
  get children() {
    return z.array(sliceNodeSchema).readonly();
  },
});

/** `slices.md`: every slice by its parent. */
export const slicesPageSchema = z.strictObject({ slices: z.array(sliceNodeSchema) });
export type SlicesPage = Inferred<typeof slicesPageSchema>;

/** Rows of one kind as its schema reads them, each with its id and author; others left out. */
export const ofKind = <F extends FactSchema>(
  rows: readonly PageRow[],
  kind: FactType<DalboFacts>,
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

/** What the rows say of the slices, read once (slice-033b): every slice's view, and its rows by the page they're on. */
export interface SliceRows {
  readonly views: readonly SliceView[];
  /** Each page's slice, and under it each slice on that page with its rows, in the order given. */
  readonly onPage: ReadonlyMap<SliceId, ReadonlyMap<SliceId, readonly PageRow[]>>;
}

/** Every slice the rows make, as `slices` shows them. */
const viewsOf = (rows: readonly PageRow[]): readonly SliceView[] =>
  viewSlices({
    sliceAdded: ofKind(rows, "sliceAdded", FACTS.sliceAdded),
    sliceStateSet: ofKind(rows, "sliceStateSet", FACTS.sliceStateSet),
    sliceOwnerSet: ofKind(rows, "sliceOwnerSet", FACTS.sliceOwnerSet),
    sliceStartedOnBranch: ofKind(rows, "sliceStartedOnBranch", FACTS.sliceStartedOnBranch),
  });

/** A slice's parent: its own, or a purpose subslice's slice, which it's a part of (chosen 4). */
const parentIn = (view: SliceView): SliceId | null =>
  view.parent ?? (purposeSubsliceOf(view.slice) === null ? null : parentOf(view.slice));

const knownOf = (view: SliceView): Inferred<typeof sliceKnownSchema> => ({
  name: view.name,
  parent: parentIn(view),
  state: view.state,
  owner: view.owner,
  note: view.note,
  started:
    view.started === null
      ? null
      : { at: view.started.at, branch: view.started.branch, onto: view.started.onto },
  plan: view.started?.plan?.path ?? null,
});

const LEFT_OUT = new Set(["type", "id", "author", "atTime", "repoId", "sliceId"]);

const factOf = (row: PageRow): Inferred<typeof factShownSchema> => ({
  at: shownOf(row.atTime),
  type: shownOf(row.type),
  author: shownOf(row.author),
  id: shownIdSchema.parse(String(row.id).slice(0, 8)),
  fields: Object.entries(row)
    .filter(([name]) => !LEFT_OUT.has(name))
    .map(([field, value]) => ({ field: rowFieldSchema.parse(field), value: shownOf(value) })),
});

/** Oldest first, by time then id: a page's facts, newest last. */
const oldestFirst = (a: PageRow, b: PageRow) =>
  String(a.atTime).localeCompare(String(b.atTime)) || String(a.id).localeCompare(String(b.id));

/** The rows read for the slices' pages, gone through once, however many pages are made from them. */
export const sliceRowsOf = (rows: readonly PageRow[]): SliceRows => {
  const onPage = new Map<SliceId, Map<SliceId, PageRow[]>>();
  for (const row of rows) {
    const slice = sliceOf(row);
    if (slice === null) continue;
    const parts = onPage.get(ownerOf(slice)) ?? new Map<SliceId, PageRow[]>();
    onPage.set(ownerOf(slice), parts);
    const theirs = parts.get(slice) ?? [];
    parts.set(slice, theirs);
    theirs.push(row);
  }
  return { views: viewsOf(rows), onPage };
};

const partOf = (
  slice: SliceId,
  views: readonly SliceView[],
  rows: readonly PageRow[],
): SlicePart => {
  const view = views.find((each) => each.slice === slice);
  return {
    slice,
    known: view === undefined ? null : knownOf(view),
    facts: rows.toSorted(oldestFirst).map((row) => factOf(row)),
  };
};

/** A slice's page: the slice, then each of its purpose subslices. */
export const slicePageQuery = ({ views, onPage }: SliceRows, slice: SliceId): SlicePage => {
  const parts = [...(onPage.get(slice) ?? [])];
  return {
    slice,
    part: partOf(slice, views, parts.find(([of]) => of === slice)?.[1] ?? []),
    subslices: parts
      .filter(([of]) => of !== slice)
      .toSorted(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
      .map(([sub, rows]) => partOf(sub, views, rows)),
  };
};

/** `slices.md`: each slice under its parent, a slice of no known parent at the top. */
export const slicesPageQuery = ({ views }: SliceRows): SlicesPage => {
  const known = new Set(views.map((view) => view.slice));
  const under = (view: SliceView): SliceId | null => {
    const parent = parentIn(view);
    return parent !== null && parent !== view.slice && known.has(parent) ? parent : null;
  };
  const nodeOf = (view: SliceView): SliceNode => ({
    slice: view.slice,
    page: slicePageOf(view.slice),
    name: view.name,
    state: view.state,
    owner: view.owner,
    children: views.filter((child) => under(child) === view.slice).map((child) => nodeOf(child)),
  });
  return { slices: views.filter((view) => under(view) === null).map((view) => nodeOf(view)) };
};
