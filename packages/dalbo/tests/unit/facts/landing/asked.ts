import {
  branchNameSchema,
  type BranchName,
  planPathSchema,
  type SliceId,
  sliceIdSchema,
} from "dalbo-facts";
import type { KeptOfSlice, LandingStep } from "#src/facts/landing/landing.contract.ts";
import type { BranchAsked, BranchAt } from "dalbo-version-control";

/** What the landing rule's tests ask of (slice-059): slice-023b, begun on slice-023's branch. */

export const PARENT: SliceId = sliceIdSchema.parse("slice-023");
export const CHILD: SliceId = sliceIdSchema.parse("slice-023b");
export const MAIN: BranchName = branchNameSchema.parse("main");
export const PARENT_BRANCH: BranchName = branchNameSchema.parse("slice-023-lint");
export const BRANCH: BranchName = branchNameSchema.parse("slice-023b-held");

/** slice-023b's start. */
export const STARTED: BranchAsked = {
  branch: BRANCH,
  onto: PARENT_BRANCH,
  plan: planPathSchema.parse("docs/dalbo/plans/slice-023b-held.md"),
};

/** What's kept of slice-023b in `state`: with a start where git was asked of its branch, and none where it wasn't. */
export const keptIn = (state: KeptOfSlice["state"], at: BranchAt | null): KeptOfSlice => ({
  slice: CHILD,
  state,
  started: at === null ? null : STARTED,
});

export const NOT_A_PURPOSE: LandingStep = { asked: "is-it-a-purpose", got: "no" };

type Said = Extract<LandingStep, { readonly asked: "what-is-said" }>["got"];

/** The way to an answer: that it's no purpose, what's said of it, then `rest`. */
export const wayBy = (got: Said, rest: readonly LandingStep[]): readonly LandingStep[] => [
  NOT_A_PURPOSE,
  { asked: "what-is-said", got },
  ...rest,
];

/** What a question of a branch's work gets: `not-asked` where no start is kept. */
export const workIn = (at: BranchAt | null): BranchAt | "not-asked" => at ?? "not-asked";
