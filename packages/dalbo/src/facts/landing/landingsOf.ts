import { planPathSchema, purposeSubsliceOf, type SliceId } from "dalbo-facts";
import { firstStartOf, type SliceFacts, stateOf } from "#src/commands/sliceView.ts";
import type { KeptOfSlice, LandingsOf, OnSlice, SliceLanding } from "./landing.contract.ts";
import { landingOf, sliceItIsOn } from "./landing.ts";
import type { BranchAsked, BranchAt } from "dalbo-version-control";

/** Where each slice asked has got to (slice-059): it finds what the rule needs, git asked once for them all, and decides nothing. */

/** What's kept of a slice's start, to look for its branch by; null for none, and for a purpose's, which has no plan and is never looked for. */
const startedOf = (facts: SliceFacts, slice: SliceId): BranchAsked | null => {
  const start = firstStartOf(facts.sliceStartedOnBranch, slice);
  if (start === null || purposeSubsliceOf(slice) !== null) return null;
  const { sliceBranchName: branch, startsFromBranchName: onto, docLocation } = start;
  if (docLocation === null) {
    // can't happen: `slice start` keeps a plan with every start but a purpose's
    throw new Error(`${slice} was started with no plan: no command lets it be so`);
  }
  return { branch, onto, plan: planPathSchema.parse(docLocation) };
};

const keptOf = (facts: SliceFacts, slice: SliceId): KeptOfSlice => ({
  slice,
  state: stateOf(facts, slice),
  started: startedOf(facts, slice),
});

/** What's kept of each slice asked for, worked out once: one that others are on is met on the way up from each. */
const keptOnce = (facts: SliceFacts): ((slice: SliceId) => KeptOfSlice) => {
  const known = new Map<SliceId, KeptOfSlice>();
  return (slice) => {
    const before = known.get(slice);
    if (before !== undefined) return before;
    const kept = keptOf(facts, slice);
    known.set(slice, kept);
    return kept;
  };
};

/** Those `met`, the slice, and each one up from it, till one that's at the top or was met already. */
const wayUp = (facts: SliceFacts, slice: SliceId, met: readonly SliceId[]): readonly SliceId[] => {
  const on = sliceItIsOn(facts, slice);
  const way = [...met, slice];
  return on === null || way.includes(on) ? way : wayUp(facts, on, way);
};

/** What git has of each started slice's branch, asked for once, by the slice. */
const seenIn = async (
  { branchesAt, cwd }: Parameters<LandingsOf>[0],
  kept: readonly KeptOfSlice[],
): Promise<ReadonlyMap<SliceId, BranchAt>> => {
  const begun = kept.flatMap(({ slice, started }) =>
    started === null ? [] : [{ slice, started }],
  );
  const found = await branchesAt(
    cwd,
    begun.map(({ started }) => started),
  );
  return new Map(begun.flatMap(({ slice }, n) => found.slice(n, n + 1).map((at) => [slice, at])));
};

export const landingsOf: LandingsOf = async (asks, facts, slices) => {
  const every = new Set(slices.flatMap((slice) => wayUp(facts, slice, [])));
  const kept = keptOnce(facts);
  const seen = await seenIn(
    asks,
    [...every].map((slice) => kept(slice)),
  );
  /** The slice it's on is worked out first; one that's among those `below` has been met on the way up. */
  const found = (slice: SliceId, below: readonly SliceId[]): SliceLanding => {
    const met = [...below, slice];
    const up = sliceItIsOn(facts, slice);
    const on: OnSlice | null =
      up === null ? null : { slice: up, landing: met.includes(up) ? null : found(up, met).landing };
    return { slice, ...landingOf(kept(slice), seen.get(slice) ?? null, on) };
  };
  return slices.map((slice) => found(slice, []));
};
