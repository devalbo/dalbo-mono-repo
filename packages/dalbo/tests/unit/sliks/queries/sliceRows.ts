import { KINDS, type Kinds } from "../../../../src/facts/kinds/all.ts";
import { parseStored } from "../../../../src/facts/schema.ts";
import type { SliceRows } from "../../../../src/sliks/queries/changed.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";
import { at } from "./sliksRows.ts";

/**
 * A slice's rows, built a write at a time for `changed`'s tests (slice-012d, IF-01): each by its
 * slice, its minute and who wrote it, the rows as a store lists them.
 */

let made = 0;
const stored = <K extends keyof Kinds>(
  kind: K,
  slice: string,
  minute: number,
  by: string,
  fields: Record<string, unknown> = {},
) => {
  made += 1;
  return parseStored(KINDS[kind], {
    ...rawRowOf(kind, { ...fields, sliceId: slice, atTime: at(minute) }),
    id: `row${String(made).padStart(18, "0")}B`,
    author: by,
  });
};

export const added = (slice: string, minute: number, by = "devalbo") => ({
  sliceAdded: [stored("sliceAdded", slice, minute, by, { parentSliceId: null })],
});
export const owner = (
  slice: string,
  agent: string,
  minute: number,
  by = "devalbo",
  note: string | null = null,
) => ({
  sliceOwnerSet: [stored("sliceOwnerSet", slice, minute, by, { sliceOwner: agent, note })],
});
export const state = (
  slice: string,
  word: string,
  minute: number,
  by = "devalbo",
  note: string | null = null,
) => ({
  sliceStateSet: [stored("sliceStateSet", slice, minute, by, { sliceState: word, note })],
});
export const started = (slice: string, branch: string, minute: number, by = "devalbo") => ({
  sliceStartedOnBranch: [
    stored("sliceStartedOnBranch", slice, minute, by, { sliceBranchName: branch }),
  ],
});
export const workflow = (slice: string, minute: number, by = "devalbo") => ({
  sliceWorkflowSet: [stored("sliceWorkflowSet", slice, minute, by)],
});
export const merged = (slice: string, minute: number, by = "devalbo") => ({
  branchMergedIntoSlice: [stored("branchMergedIntoSlice", slice, minute, by)],
});

/** The rows of the writes given, every kind together. */
export const sliceRowsOf = (...writes: readonly Partial<SliceRows>[]): SliceRows => ({
  sliceAdded: writes.flatMap((write) => write.sliceAdded ?? []),
  sliceStateSet: writes.flatMap((write) => write.sliceStateSet ?? []),
  sliceOwnerSet: writes.flatMap((write) => write.sliceOwnerSet ?? []),
  sliceStartedOnBranch: writes.flatMap((write) => write.sliceStartedOnBranch ?? []),
  sliceWorkflowSet: writes.flatMap((write) => write.sliceWorkflowSet ?? []),
  branchMergedIntoSlice: writes.flatMap((write) => write.branchMergedIntoSlice ?? []),
});
