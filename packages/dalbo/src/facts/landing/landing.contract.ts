import type { Inferred, ShownWords } from "dalbo-brands";
import {
  branchNameSchema,
  type FilePath,
  planPathSchema,
  type SliceId,
  sliceIdSchema,
  type SliceState,
} from "dalbo-facts";
import { z } from "zod";
import type { SliceFacts } from "#src/commands/sliceView.ts";

/**
 * slice-059: where a slice's work has got to, worked out in one place (devalbo, 2026-12-27: "knowing if a slice has landed in general sounds like a potentially
 * useful bit of functionality"). By cl-albo1, 2026-12-27, the third version, as put right for cl-vk7/683. In `packages/dalbo/src/facts/landing/`: `landing.ts` has `landingOf` and `sliceItIsOn`, `landingsOf.ts` `landingsOf`, `landingDrawn.ts` `landingDrawn`. It only answers: what's done about it is each command's.
 *
 * Not `Landed` in `ports.ts`, which is whether the dalbo that's running has landed.
 */

/**
 * How much of what its branch has is where it's said to have landed. `more-since`: it has commits that aren't there, made after. `not-known`: git had nothing to
 * say, as no start is kept or its branch is gone, so it's what was said and nobody has looked.
 */
export const wholeSchema = z.enum(["all-there", "more-since", "not-known"]);
export type Whole = Inferred<typeof wholeSchema>;

/**
 * Where a slice has got to. **Every case is one a command has to consider: a `switch` over `is` has no `default`.**
 *
 * - `purpose`: a purpose subslice, `slice-003.implementation`, which never lands by itself: ask of the slice it's `of`. By `purposeSubsliceOf`, so a slice under one, `slice-003.verification.a`,
 *   isn't one, and is worked out as any slice is.
 * - `not-started`: no start is kept, and nobody has said it's being built.
 * - `branch-unknown`: it's said to be building, and no start is kept, as one started by hand: which branch can't be told.
 * - `branch-not-there`: a start is kept, and there's no such branch: its git commands weren't run, or it was deleted.
 * - `being-built`: its branch has work that's on no line it's asked of, or has nothing yet.
 * - `merged-still-open`: all its branch has is on `line`, `main` or the branch it started on, and nobody has said it's landed. Not a fault: a slice whose subslices
 *   land one at a time is so between them.
 * - `landed-on-main`, and `landed-on-slice`, on the branch of the slice it's `on` and no further yet.
 * - `dropped`.
 *
 * **`main` is this computer's.** Between a land and its push it's here and not on GitHub, so none of these says pushed.
 */
export const landingSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("purpose"), of: sliceIdSchema }),
  z.strictObject({ is: z.literal("not-started") }),
  z.strictObject({ is: z.literal("branch-unknown") }),
  z.strictObject({ is: z.literal("branch-not-there"), branch: branchNameSchema }),
  z.strictObject({ is: z.literal("being-built"), branch: branchNameSchema }),
  z.strictObject({
    is: z.literal("merged-still-open"),
    branch: branchNameSchema,
    line: branchNameSchema,
  }),
  z.strictObject({ is: z.literal("landed-on-main"), whole: wholeSchema }),
  z.strictObject({ is: z.literal("landed-on-slice"), on: sliceIdSchema, whole: wholeSchema }),
  z.strictObject({ is: z.literal("dropped") }),
]);
export type Landing = Inferred<typeof landingSchema>;

/** What git can have of a branch, as `BranchAt` says it, and `not-asked` where no start is kept. */
const work = z.enum(["not-asked", "gone", "nothing-yet", "own-work", "on-main", "on-started-on"]);
const yesNo = z.enum(["yes", "no"]);
/**
 * One question the rule asks, with one thing it can get: a pair that can't be is refused. In the order they're asked. Where landed work is, is two questions, one for
 * each thing said, so that a question and what it got are always enough to say what comes next.
 */
export const landingStepSchema = z.discriminatedUnion("asked", [
  z.strictObject({ asked: z.literal("is-it-a-purpose"), got: yesNo }),
  z.strictObject({
    asked: z.literal("what-is-said"),
    got: z.enum(["dropped", "landed-on-main", "landed-on-parent", "building", "open"]),
  }),
  z.strictObject({ asked: z.literal("where-is-work-said-on-main"), got: work }),
  z.strictObject({ asked: z.literal("where-is-work-said-on-parent"), got: work }),
  z.strictObject({ asked: z.literal("has-the-slice-it-is-on-landed-on-main"), got: yesNo }),
  z.strictObject({ asked: z.literal("is-a-start-kept-of-one-building"), got: yesNo }),
  z.strictObject({ asked: z.literal("is-a-start-kept-of-one-open"), got: yesNo }),
  z.strictObject({ asked: z.literal("where-is-open-work"), got: work.exclude(["not-asked"]) }),
]);
export type LandingStep = Inferred<typeof landingStepSchema>;

/** An answer, and each question it went through, the first first (devalbo, 2026-12-27: "we should be able to show its flow/decision making process and answer via diagram"). */
export interface LandingFound {
  readonly landing: Landing;
  readonly by: readonly LandingStep[];
}

/**
 * The rule drawn, as Mermaid's own text: every question, what each can get, and every answer. Given what was found of a slice, the way it went and its answer are
 * marked; null, the rule alone. **Drawn from the same table the rule is worked out by,** so the drawing can't say otherwise. How it's written (cl-vk7/687):
 *
 * - **A question's node is named by its `asked`:** `is-it-a-purpose{"Is it a purpose subslice?"}`. An answer's by its `is`, with `-more-since` after it where that's its `whole`: `landed-on-main-more-since(["landed on main, more since"])`.
 *   "All there" and "not known" are one answer here. What a box says is the builder's.
 * - **An arrow is one line,** with what it gets in this contract's own words, and a comma and a space between those that go the same way: `where-is-open-work -->|"nothing-yet, own-work"| being-built`.
 * - **The way is the last line,** the questions in the order asked and then the answer, with a `classDef way` line before it: `class is-it-a-purpose,what-is-said,dropped way`. Given null, neither is there.
 * - **`docs/dalbo/slice-lifecycle.md` has `landingDrawn(null)` whole,** in a `mermaid` block, and a test compares the two as they are.
 */
export type LandingDrawn = (found: LandingFound | null) => ShownWords;

/** A started slice's branch, to be looked for: `onto`, the one it started on, `main` for most; `plan`, where its first commit put its plan. */
export const branchAskedSchema = z.strictObject({
  branch: branchNameSchema,
  onto: branchNameSchema,
  plan: planPathSchema,
});
export type BranchAsked = Inferred<typeof branchAskedSchema>;

/**
 * What git has of it. `on-main` and `on-started-on`: every commit it has is there, and so is its plan; `on-main` where it's both, and always where it started on
 * `main`. `nothing-yet`: every commit is on one of them, and its plan is on neither, so none is its own.
 */
export const branchAtSchema = work.exclude(["not-asked"]);
export type BranchAt = Inferred<typeof branchAtSchema>;

/**
 * Behind `ctx.code`, and all it asks of git. An answer for each asked, in the order asked. **As few git commands as there are branches started on, never one a
 * slice:** every branch on `main` is one command, and `main` isn't asked twice for a slice that started there.
 *
 * **A branch started on that isn't there has nothing on it:** `main` alone answers for that slice, `own-work` where it's not all there, and every other slice asked
 * has its answer. It reads, and changes nothing. Git failing in any other way is thrown, never taken for an answer.
 *
 * `branchesAt`, in `src/adapters/git/branchesAt.ts`, given a `Runner`, and on `ctx.code` in `ports.ts`. **It runs these three, word for word, and no other git command** (cl-vk7/683#4, cl-rv1/795):
 *
 * - which branches there are, once: `git for-each-ref --format=%(refname:lstrip=2) refs/heads`
 * - which are all on a line, once a line: `git for-each-ref --merged=refs/heads/<line> --format=%(refname:lstrip=2) refs/heads`
 * - which plans are on it, once a line: `git ls-tree -r --full-tree --name-only refs/heads/<line> -- <plan> …`, since without `--full-tree` it answers by the folder it's run in (cl-vk7/684)
 *
 * `refs/heads/` whole and `lstrip=2`, since git takes a tag of the same name first. A line that isn't there is known from the first, so the other two are never asked of it.
 */
export type BranchesAt = (
  cwd: FilePath,
  asked: readonly BranchAsked[],
) => Promise<readonly BranchAt[]>;

/** What's kept of a slice. */
export interface KeptOfSlice {
  readonly slice: SliceId;
  readonly state: SliceState | null;
  readonly started: BranchAsked | null;
}
/**
 * The slice whose branch this one was landed on, by `SliceItIsOn`, and where that has got to: null where it was met already on the way up, as facts that go in a ring
 * have it, which counts as not landed on `main`.
 */
export interface OnSlice {
  readonly slice: SliceId;
  readonly landing: Landing | null;
}
/**
 * The whole rule, pure, and the only place that decides: what's kept of a slice; what git has of its branch, null where no start is kept; and the slice it's on, null
 * for one at the top alone. **One at the top said to be landed on its parent is thrown,** as our own fault: no command lets it be said.
 */
export type LandingOf = (
  kept: KeptOfSlice,
  at: BranchAt | null,
  on: OnSlice | null,
) => LandingFound;

/**
 * Which slice's branch a slice was landed on: the one whose start has the branch it started on; its parent by its id where no slice's does, as a candidate's
 * branch, or `main`, or no start. Null for a slice at the top. slice-023e, begun on slice-023a's branch, is on slice-023a and not slice-023.
 */
export type SliceItIsOn = (facts: SliceFacts, slice: SliceId) => SliceId | null;

/** What `LandingsOf` asks git by, and from where. */
export interface LandingAsks {
  readonly branchesAt: BranchesAt;
  readonly cwd: FilePath;
}

/**
 * What commands call: each slice asked, with where it has got to, in the order asked. One with nothing kept of it is `not-started`. It decides nothing: it finds what
 * `LandingOf` needs, the slice each is on before the slice itself. One met again on its own way up is named with a `landing` of null, so facts that go in a ring still end.
 */
export type LandingsOf = (
  asks: LandingAsks,
  facts: SliceFacts,
  slices: readonly SliceId[],
) => Promise<readonly SliceLanding[]>;
export interface SliceLanding extends LandingFound {
  readonly slice: SliceId;
}
