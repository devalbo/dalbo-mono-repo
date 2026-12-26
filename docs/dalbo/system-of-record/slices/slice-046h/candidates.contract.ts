import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import {
  branchNameSchema,
  type Commit,
  commitSchema,
  docLocationSchema,
  type FilePath,
  sliceIdSchema,
  timestampSchema,
} from "dalbo-facts";
import { z } from "zod";
import { sliceToTrySchema } from "../conflicts.contract.ts";
import { type MergesTried, mergesTriedSchema } from "../pairs/pairs.contract.ts";

/**
 * slice-046h: `dalbo view candidates`, the open candidate and what's lining up for the next. By cl-albo1, 2026-12-24. In
 * `packages/dalbo/src/commits/candidates/`; the words alone are the view's. Read from git and the slices' states: **what dalbo has no row
 * of, a sign-off, a check's end, a candidate given up, isn't in the answer, and the view says so.**
 */

export const commitsAheadSchema = counted(
  "commits on one branch and not on another, merges left out",
  z.int().nonnegative(),
);

/**
 * Where a candidate stands, by git alone. **The first that's so, in this order, is the one given:** on `main`; tried again since, by a later
 * attempt of its own; `main` has a commit it hasn't, so `main` can't be fast-forwarded to it; or not landed, which is as much as git knows:
 * its check may have failed.
 */
export const candidateStandingSchema = z.enum([
  "on-main",
  "tried-again",
  "main-has-moved",
  "not-landed",
]);
export type CandidateStanding = Inferred<typeof candidateStandingSchema>;

/** One slice in a candidate: its plan is there. A start puts the plan in the branch's first commit, and no other slice's branch has it unless it took this one in. **Only where `main` hasn't that plan:** where it has, every branch has, so nothing is said by it. */
export const heldInCandidateSchema = z.strictObject({
  slice: sliceIdSchema,
  /** What its branch has and the candidate hasn't: any at all, and the candidate is of an older head than the slice's now. */
  since: commitsAheadSchema,
});
export type HeldInCandidate = Inferred<typeof heldInCandidateSchema>;

export const candidateSeenSchema = z.strictObject({
  branch: branchNameSchema,
  head: commitSchema,
  madeAt: timestampSchema,
  standing: candidateStandingSchema,
  /** The slices being built whose work is in it. None once they've landed: a landed slice isn't being built. */
  holds: z.array(heldInCandidateSchema),
});
export type CandidateSeen = Inferred<typeof candidateSeenSchema>;

/** A branch of a slice's own, for its checks or its joining, with work that neither the slice's branch, `main` nor a candidate not landed has. */
export const notJoinedSchema = z.strictObject({
  branch: branchNameSchema,
  commits: commitsAheadSchema.refine((many) => many > 0),
});
export type NotJoined = Inferred<typeof notJoinedSchema>;

/** One slice being built whose branch is here. One whose branch isn't is in `merges.rows`, saying so. */
export const liningUpSchema = z.strictObject({
  slice: sliceIdSchema,
  /** Whether a candidate or another's branch can be seen to have it: not where it was started with no plan, or `main` has its plan already. */
  canBeSeen: z.boolean(),
  head: commitSchema,
  headAt: timestampSchema,
  /** What it has that `main` hasn't, merges left out. One is its plan's alone. */
  commits: commitsAheadSchema,
  /** The other slices being built whose plan is in it, and `main` hasn't it, so their commits are among those: one was merged in before it landed. */
  carries: z.array(sliceIdSchema),
  /** What `main` has that it hasn't: any at all, and `main` is to be merged in. */
  behindMain: commitsAheadSchema,
  notJoined: z.array(notJoinedSchema),
});
export type LiningUp = Inferred<typeof liningUpSchema>;

/** Everything found, whole. */
export const candidatesAnswerSchema = z.strictObject({
  /** Every candidate branch here, the newest first. */
  candidates: z.array(candidateSeenSchema),
  liningUp: z.array(liningUpSchema),
  /** What conflicts with `main` and with each other: slices 048 and 048a's answer, as it is. */
  merges: mergesTriedSchema,
});
export type CandidatesAnswer = Inferred<typeof candidatesAnswerSchema>;

/** A branch as git lists it. */
export const branchSeenSchema = z.strictObject({
  branch: branchNameSchema,
  head: commitSchema,
  headAt: timestampSchema,
});
export type BranchSeen = Inferred<typeof branchSeenSchema>;

/** How a branch's name begins, whole up to its last mark: `candidate/`, `slice-048.`, `slice-048-conflicts.`. No branch is named so. */
export const branchBeginningSchema = defaultBranded(
  "BranchBeginning",
  z.string().regex(/^[a-z0-9][A-Za-z0-9._/-]*[./]$/u),
).schema();
export type BranchBeginning = Inferred<typeof branchBeginningSchema>;

/** A slice being built, its branch, and where its plan is, from the row of its start. Null: it was started with none. */
export const sliceLiningUpSchema = sliceToTrySchema.extend({
  plan: docLocationSchema.nullable(),
});
export type SliceLiningUp = Inferred<typeof sliceLiningUpSchema>;

/** git, asked by what's wanted. It changes nothing. A failure is a throw in git's words, never an empty answer. */
export interface BranchesSeen {
  /** Every branch whose name begins so. */
  readonly beginning: (cwd: FilePath, start: BranchBeginning) => Promise<readonly BranchSeen[]>;
  /** Whether the file is in the commit. */
  readonly holdsFile: (
    cwd: FilePath,
    head: Commit,
    file: NonNullable<SliceLiningUp["plan"]>,
  ) => Promise<boolean>;
  /** How many commits `head` has that none of `others` has, merges left out. */
  readonly ahead: (
    cwd: FilePath,
    head: Commit,
    others: readonly Commit[],
  ) => Promise<Inferred<typeof commitsAheadSchema>>;
  /** Whether `head` has `other` in it. */
  readonly has: (cwd: FilePath, head: Commit, other: Commit) => Promise<boolean>;
}

/** `slices` are those being built; `merges` is what trying them found, whose `main` is the one used throughout. */
export type CandidatesOf = (
  branches: BranchesSeen,
  cwd: FilePath,
  slices: readonly SliceLiningUp[],
  merges: MergesTried,
) => Promise<CandidatesAnswer>;

/** In words, `now` being when it was asked. Which candidates and columns are shown is settled here alone. */
export type CandidatesPrinted = (
  answer: CandidatesAnswer,
  now: Inferred<typeof timestampSchema>,
) => ShownWords;
