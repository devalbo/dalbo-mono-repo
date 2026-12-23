import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  agentNameSchema,
  branchNameSchema,
  noteFreeTextSchema,
  sliceIdSchema,
  sliceStateWordSchema,
  type SliceId,
  timestampSchema,
} from "../../facts/kinds/brands.ts";
import type { DalboFacts, StoredOf } from "../../facts/schema.ts";
import { type Agent, agentSchema } from "../../facts/sliceSchema.ts";
import { parentOf, purposeSubsliceOf } from "../../facts/basics/sliceIds.ts";
import type { SliceFacts } from "../../commands/sliceView.ts";

/**
 * `slices --changed` as a query function (slice-012d, Design 5; contract, "The interfaces"): each
 * fact of the agent's slices at or after `since`, who and when, a change a line, its words apart.
 */

/** Every kind of a slice's own rows: the view's four, and the two it doesn't read. */
export interface SliceRows extends SliceFacts {
  readonly sliceWorkflowSet: readonly StoredOf<DalboFacts, "sliceWorkflowSet">[];
  readonly branchMergedIntoSlice: readonly StoredOf<DalboFacts, "branchMergedIntoSlice">[];
}

/** What a change was, for its words (answer 2): a state, an owner, a note, a start, or a kind. */
const changeSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("state"), state: sliceStateWordSchema }),
  z.strictObject({ kind: z.literal("owner"), owner: agentNameSchema }),
  z.strictObject({ kind: z.literal("note"), note: noteFreeTextSchema }),
  z.strictObject({ kind: z.literal("started"), branch: branchNameSchema }),
  z.strictObject({
    kind: z.literal("other"),
    factKind: z.enum(["sliceAdded", "sliceWorkflowSet", "branchMergedIntoSlice"]),
  }),
]);

export const changedSchema = z.array(
  z.strictObject({
    slice: sliceIdSchema,
    change: changeSchema,
    by: agentSchema.nullable(),
    at: timestampSchema,
  }),
);
export type Changed = Inferred<typeof changedSchema>;
type Line = Changed[number];

/** Who owns each slice now: its newest owner set, the later row on a tie. */
export const ownersNow = (rows: SliceRows): ReadonlyMap<SliceId, string> =>
  new Map(
    rows.sliceOwnerSet
      .toSorted((a, b) => a.atTime.localeCompare(b.atTime) || a.id.localeCompare(b.id))
      .map((row) => [row.sliceId, row.sliceOwner]),
  );

/** The slices `agent` owns, and each slice it owns a purpose subslice of (Design 5). */
const slicesOf = (rows: SliceRows, agent: Agent): ReadonlySet<SliceId> => {
  const owned = [...ownersNow(rows)].filter(([, owner]) => owner === agent).map(([id]) => id);
  const parents = owned.flatMap((id) => {
    const parent = purposeSubsliceOf(id) === null ? null : parentOf(id);
    return parent === null ? [] : [parent];
  });
  return new Set([...owned, ...parents]);
};

/** A line of a row: which slice, by whom, when. */
const lineOf = (
  row: { readonly sliceId: SliceId; readonly author: Agent | null; readonly atTime: string },
  change: Line["change"],
): Line => ({ slice: row.sliceId, change, by: row.author, at: timestampSchema.parse(row.atTime) });

/** A note's line, once a write: a state and an owner set together carry it both. */
const notesOf = (rows: SliceRows): readonly Line[] => {
  const notes = new Map<string, Line>();
  for (const row of [...rows.sliceStateSet, ...rows.sliceOwnerSet]) {
    if (row.note === null) continue;
    const key = [row.sliceId, row.author, row.atTime, row.note].join("\n");
    if (!notes.has(key)) notes.set(key, lineOf(row, { kind: "note", note: row.note }));
  }
  return [...notes.values()];
};

/** Every row's line, in answer 2's kinds. */
const linesOf = (rows: SliceRows): readonly Line[] => [
  ...rows.sliceAdded.map((row) => lineOf(row, { kind: "other", factKind: "sliceAdded" })),
  ...rows.sliceStateSet.map((row) => lineOf(row, { kind: "state", state: row.sliceState })),
  ...rows.sliceOwnerSet.map((row) => lineOf(row, { kind: "owner", owner: row.sliceOwner })),
  ...notesOf(rows),
  ...rows.sliceStartedOnBranch.map((row) =>
    lineOf(row, { kind: "started", branch: row.sliceBranchName }),
  ),
  ...rows.sliceWorkflowSet.map((row) =>
    lineOf(row, { kind: "other", factKind: "sliceWorkflowSet" }),
  ),
  ...rows.branchMergedIntoSlice.map((row) =>
    lineOf(row, { kind: "other", factKind: "branchMergedIntoSlice" }),
  ),
];

/**
 * Each fact of the slices `agent` owns or owns a purpose subslice of, at or after `since` (null:
 * all), oldest first; a write's lines in answer 2's order, state, owner, note.
 */
export const changed = (rows: SliceRows, agent: Agent, since: string | null): Changed => {
  const mine = slicesOf(rows, agent);
  return linesOf(rows)
    .filter((line) => mine.has(line.slice) && (since === null || line.at >= since))
    .toSorted((a, b) => a.at.localeCompare(b.at));
};
