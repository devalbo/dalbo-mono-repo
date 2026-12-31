import { agentSchema, factIdSchema, KINDS, parseStored } from "dalbo-facts";
import type { Kinds } from "dalbo-facts";
import type { SliceRows } from "#src/sliks/queries/changed.ts";
import { rawRowOf } from "dalbo-facts/shared-test";
import type { z } from "zod";
import { at } from "./sliksRows.ts";

/**
 * A slice's rows, built a write at a time for `changed`'s tests (slice-012d, IF-01): each by its
 * slice, its minute and who wrote it, the rows as a store lists them.
 */

type Owned = z.input<Kinds["sliceOwnerSet"]>;
type Stated = z.input<Kinds["sliceStateSet"]>;
type Slice = Owned["sliceId"];
type Minute = Parameters<typeof at>[0];
/** Who wrote it, and the note it came with. */
interface Said {
  readonly by: Owned["sliceOwner"];
  readonly note: Owned["note"];
}
const BY_DEVALBO: Said = { by: "devalbo", note: null };

/** Each row's number, none given twice. */
const numbers = Array.from({ length: 10_000 }).keys();
const stored = <Kind extends keyof Kinds>(
  kind: Kind,
  slice: Slice,
  minute: Minute,
  by: Said["by"],
  fields: Parameters<typeof rawRowOf>[1],
) =>
  parseStored(KINDS[kind], {
    ...rawRowOf(kind, { ...fields, sliceId: slice, atTime: at(minute) }),
    id: factIdSchema.parse(`row${String(numbers.next().value).padStart(18, "0")}B`),
    author: agentSchema.parse(by),
  });

type Rows<Kind extends keyof SliceRows> = Pick<SliceRows, Kind>;

const added = (slice: Slice, minute: Minute): Rows<"sliceAdded"> => ({
  sliceAdded: [stored("sliceAdded", slice, minute, BY_DEVALBO.by, { parentSliceId: null })],
});
const ownerSaid = (
  slice: Slice,
  sliceOwner: Owned["sliceOwner"],
  minute: Minute,
  { by, note }: Said,
): Rows<"sliceOwnerSet"> => ({
  sliceOwnerSet: [stored("sliceOwnerSet", slice, minute, by, { sliceOwner, note })],
});
/** Set by devalbo, with no note. */
const owner = (
  slice: Slice,
  sliceOwner: Owned["sliceOwner"],
  minute: Minute,
): Rows<"sliceOwnerSet"> => ownerSaid(slice, sliceOwner, minute, BY_DEVALBO);
const stateSaid = (
  slice: Slice,
  sliceState: Stated["sliceState"],
  minute: Minute,
  { by, note }: Said,
): Rows<"sliceStateSet"> => ({
  sliceStateSet: [stored("sliceStateSet", slice, minute, by, { sliceState, note })],
});
/** Set by devalbo, with no note. */
const state = (
  slice: Slice,
  sliceState: Stated["sliceState"],
  minute: Minute,
): Rows<"sliceStateSet"> => stateSaid(slice, sliceState, minute, BY_DEVALBO);
const started = (
  slice: Slice,
  sliceBranchName: z.input<Kinds["sliceStartedOnBranch"]>["sliceBranchName"],
  minute: Minute,
): Rows<"sliceStartedOnBranch"> => ({
  sliceStartedOnBranch: [
    stored("sliceStartedOnBranch", slice, minute, BY_DEVALBO.by, { sliceBranchName }),
  ],
});
const workflow = (slice: Slice, minute: Minute): Rows<"sliceWorkflowSet"> => ({
  sliceWorkflowSet: [stored("sliceWorkflowSet", slice, minute, BY_DEVALBO.by, {})],
});
const merged = (slice: Slice, minute: Minute): Rows<"branchMergedIntoSlice"> => ({
  branchMergedIntoSlice: [stored("branchMergedIntoSlice", slice, minute, BY_DEVALBO.by, {})],
});

/** The rows of the writes given, every kind together. */
const sliceRowsOf = (...writes: readonly Partial<SliceRows>[]): SliceRows => ({
  sliceAdded: writes.flatMap((write) => write.sliceAdded ?? []),
  sliceStateSet: writes.flatMap((write) => write.sliceStateSet ?? []),
  sliceOwnerSet: writes.flatMap((write) => write.sliceOwnerSet ?? []),
  sliceStartedOnBranch: writes.flatMap((write) => write.sliceStartedOnBranch ?? []),
  sliceWorkflowSet: writes.flatMap((write) => write.sliceWorkflowSet ?? []),
  branchMergedIntoSlice: writes.flatMap((write) => write.branchMergedIntoSlice ?? []),
});

export { added, merged, owner, ownerSaid, sliceRowsOf, started, state, stateSaid, workflow };
