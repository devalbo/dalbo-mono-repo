import {
  agentSchema,
  type branchNameSchema,
  factIdSchema,
  filePathSchema,
  KINDS,
  parentOf,
  parseStored,
  type SliceId,
  sliceIdSchema,
  type SliceState,
} from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import type { z } from "zod";
import type { SliceFacts } from "#src/commands/sliceView.ts";
import type { LandingAsks } from "#src/facts/landing/landing.contract.ts";
import type { BranchAt } from "dalbo-version-control";

/** Slices as their rows keep them, and a git that has what each test says of their branches (slice-059). */

type SliceWritten = z.input<typeof sliceIdSchema>;
type BranchWritten = z.input<typeof branchNameSchema>;

/** A slice as a test writes it: its state, and its branch and the one it began on, where it was started. */
export interface SliceKept {
  readonly slice: SliceWritten;
  readonly state: SliceState | null;
  readonly start: {
    readonly branch: BranchWritten;
    readonly onto: BranchWritten;
    readonly plan: "a plan" | "no plan";
  } | null;
}

/** `slice` in `state`, begun on `onto` as a branch of its own id, with a plan. */
export const begun = (
  slice: SliceWritten,
  state: SliceState | null,
  onto: BranchWritten,
): SliceKept => ({ slice, state, start: { branch: `${slice}-x`, onto, plan: "a plan" } });

/** `slice` in `state`, with no start kept. */
export const unbegun = (slice: SliceWritten, state: SliceState | null): SliceKept => ({
  slice,
  state,
  start: null,
});

const HEAD = { author: agentSchema.parse("devalbo"), id: factIdSchema.parse("A".repeat(22)) };

const addedOf = ({ slice }: SliceKept) => {
  const parentSliceId = parentOf(sliceIdSchema.parse(slice));
  const row = rawRowOf("sliceAdded", { sliceId: slice, parentSliceId });
  return parseStored(KINDS.sliceAdded, { ...row, ...HEAD });
};

const statesOf = ({ slice, state }: SliceKept) =>
  state === null
    ? []
    : [
        parseStored(KINDS.sliceStateSet, {
          ...rawRowOf("sliceStateSet", { sliceId: slice, sliceState: state }),
          ...HEAD,
        }),
      ];

const startsOf = ({ slice, start }: SliceKept) => {
  if (start === null) return [];
  const { docBlob } = rawRowOf("sliceStartedOnBranch", {});
  const plan =
    start.plan === "a plan"
      ? { docLocation: `docs/dalbo/plans/${start.branch}.md`, docBlob }
      : { docLocation: null, docBlob: null };
  const fields = {
    sliceId: slice,
    sliceBranchName: start.branch,
    startsFromBranchName: start.onto,
    ...plan,
  };
  return [
    parseStored(KINDS.sliceStartedOnBranch, {
      ...rawRowOf("sliceStartedOnBranch", fields),
      ...HEAD,
    }),
  ];
};

/** The rows that keep `slices`. */
export const factsOf = (...slices: readonly SliceKept[]): SliceFacts => ({
  sliceAdded: slices.map((kept) => addedOf(kept)),
  sliceStateSet: slices.flatMap((kept) => statesOf(kept)),
  sliceOwnerSet: [],
  sliceStartedOnBranch: slices.flatMap((kept) => startsOf(kept)),
});

/** What's asked by: a git that has `work`, by branch. One not named is gone. */
export const gitWith = (work: Readonly<Record<BranchWritten, BranchAt>>): LandingAsks => {
  const had = new Map(Object.entries(work));
  return {
    cwd: filePathSchema.parse("/repo"),
    branchesAt: (_cwd, asked) => {
      const answers = asked.map(({ branch }) => had.get(branch) ?? "gone");
      return Promise.resolve(answers);
    },
  };
};

/** The ids `slices` name, in order. */
export const idsOf = (...slices: readonly SliceWritten[]): readonly SliceId[] =>
  slices.map((slice) => sliceIdSchema.parse(slice));
