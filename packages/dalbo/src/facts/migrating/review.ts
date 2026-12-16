import type { Timestamp } from "../kinds/brands.ts";
import type { FactId } from "../schema.ts";
import type { Classified, OldRows } from "./classify.ts";
import type { RebuiltStore, ReviewHash } from "./steps.ts";
import { V1_TYPES } from "./oldFiles.ts";
import { suggested } from "../../catalog/said.ts";

/**
 * `review.md` (slice-003a2a, implementation 5): what a person reads between the two runs. Each old
 * row beside its new ones, ids and all; then each note and what was read in it; then those nothing
 * was read in; then its hash and the commands to go on. The run's time is at its top and on no
 * other line (G4), so the day's differs from the rehearsal's only there, in the ids of the rows made
 * new, and in rows written since.
 */

/** What the review says beside the rows: when, of which repo, its hash, the stores to rebuild. */
export interface ReviewOf {
  readonly at: Timestamp;
  readonly repo: string;
  readonly hash: ReviewHash;
  readonly stores: readonly RebuiltStore[];
  /** ` --author <agent>`, as every command dalbo prints says who runs it. */
  readonly asMe: string;
}

/** A cell of a Markdown table: its pipes escaped, its lines' ends made breaks. */
const cell = (text: string): string => text.replaceAll("|", "\\|").replaceAll(/\r?\n/gu, "<br>");

const table = (head: readonly string[], rows: readonly (readonly string[])[]): string[] => [
  `| ${head.join(" | ")} |`,
  `| ${head.map(() => "---").join(" | ")} |`,
  ...rows.map((row) => `| ${row.map((text) => cell(text)).join(" | ")} |`),
];

/** Every old row: its kind, its slice, its id and note. */
const oldRowsIn = (old: OldRows) =>
  V1_TYPES.flatMap((type) =>
    old[type].map((row) => ({
      type,
      slice: row.slice,
      id: row.id,
      note: "note" in row ? row.note : null,
    })),
  );

/** A row's kind and id, as the review names it. */
const named = (kinds: ReadonlyMap<FactId, string>, id: FactId): string =>
  `${kinds.get(id) ?? "?"} ${id}`;

type Done = Extract<Classified, { readonly is: "classified" }>;

/** Each old row beside what it becomes, by kind and id. */
const rowsTable = (rows: ReturnType<typeof oldRowsIn>, classified: Done): string[] => {
  const kinds = new Map(classified.rows.map((kept) => [kept.id, kept.fact.type]));
  const becomes = (id: FactId): string =>
    (classified.from.get(id) ?? []).map((each) => named(kinds, each)).join("<br>");
  return table(
    ["Slice", "Was", "Becomes"],
    rows.map(({ type, slice, id }) => [slice, `${type} ${id}`, becomes(id)]),
  );
};

/** Each note read, and what it was read as. */
const readTable = (rows: ReturnType<typeof oldRowsIn>, classified: Done): string[] => {
  const labels = new Map<string, string>(
    classified.rows.flatMap((kept) =>
      kept.fact.type === "rowLabelled" ? [[kept.fact.aboutId, kept.fact.label] as const] : [],
    ),
  );
  return table(
    ["Row", "Its note", "Read as"],
    rows.flatMap(({ id, note }) => {
      const label = labels.get(id);
      return note === null || label === undefined ? [] : [[id, note, label]];
    }),
  );
};

/** Each note nothing was read in. */
const notReadTable = (rows: ReturnType<typeof oldRowsIn>, classified: Done): string[] => {
  const notRead = new Set(classified.notRead);
  return table(
    ["Row", "Its note"],
    rows.filter(({ id }) => notRead.has(id)).map(({ id, note }) => [id, note ?? ""]),
  );
};

/** The review's text. */
export const reviewText = (old: OldRows, classified: Done, of: ReviewOf): string => {
  const rows = oldRowsIn(old);
  return [
    "# The migration's review",
    "",
    `Made at ${of.at}, of ${of.repo}: ${String(rows.length)} rows of version 1 into ${String(classified.rows.length)}.`,
    "",
    "## Each row, and what it becomes",
    "",
    ...rowsTable(rows, classified),
    "",
    "## The notes read",
    "",
    ...readTable(rows, classified),
    "",
    "## The notes not read",
    "",
    "Kept whole on their rows, with no label: a person reads them, and a reading is added to the classifier, with a test, before the review is made again.",
    "",
    ...notReadTable(rows, classified),
    "",
    "## To go on",
    "",
    `This review's hash is \`${of.hash}\`. Once it's read, each store is rebuilt from it, one a run:`,
    "",
    ...of.stores.map(
      (store) =>
        `    DALBO_STORE=${store} ${suggested("facts migrate", [["reviewed", of.hash]], of.asMe)}`,
    ),
    "",
  ].join("\n");
};
