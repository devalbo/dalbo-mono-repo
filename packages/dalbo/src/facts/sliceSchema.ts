import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The slice facts: a slice, and a change to one. Their shapes are exactly the archive's, so a fact's
 * content id (store.ts) is the one the full dalbo computes, and facts written now can be replayed
 * when the rest comes back (slice-001's plan, Design §2). Every string in them is branded: the
 * rows and the JSON stay plain text, so the ids don't change.
 */

/**
 * A slice's id, whole: `slice-` and three digits (or more), then a level for each step down,
 * alternating one letter and one number, a letter first (`slice-273c2a`; devalbo, 2026-12-05). A
 * number level never starts with 0. Then, for a purpose subslice, a dot and its purpose, one step
 * down, and after it, for its own children, a dot and levels as any slice's
 * (`slice-003a1.verification`, `slice-003a1.verification.a1`; slice-003a2a, Design 6 and its
 * amendment). One purpose in an id, never two. Groups: the top-level number, the levels below it,
 * the purpose, and the levels under the purpose. The rest of what an id means (its parent, its depth,
 * its next child) is in commands/sliceIds.ts.
 */
/** The purposes a subslice can have, each writing one part of its parent's plan (Design 6). */
export const PURPOSES = ["implementation", "verification", "reconciliation"] as const;
export const purposeSchema = z.enum(PURPOSES);
export type Purpose = Inferred<typeof purposeSchema>;

/** Levels below a slice: a letter, then a number and a letter by turns. */
const LEVELS = "[a-z](?:[1-9]\\d*[a-z])*(?:[1-9]\\d*)?";

export const SLICE_ID = new RegExp(
  `^slice-(\\d{3,})((?:${LEVELS})?)(?:\\.(${PURPOSES.join("|")})(?:\\.(${LEVELS}))?)?$`,
  "u",
);

export const sliceIdSchema = defaultBranded(
  "SliceId",
  z
    .string()
    .regex(
      SLICE_ID,
      "a slice id is slice- and three digits, then a level per step down, alternating a letter and a number (slice-273, slice-273c, slice-273c2), then may be a purpose and levels under it (slice-273c2.verification, slice-273c2.verification.a)",
    ),
).schema();
export type SliceId = Inferred<typeof sliceIdSchema>;

/**
 * The repo a fact is about: its moniker, the root package.json's `name` (or, without one, the start
 * of the repo's first commit). A store can then hold several repos' facts and keep them apart.
 */
export const repoSchema = defaultBranded(
  "Repo",
  z
    .string()
    .regex(/^[a-z0-9@][a-z0-9@._/~-]{0,99}$/u, "a repo is a package name or a commit's start"),
).schema();
export type Repo = Inferred<typeof repoSchema>;

/** An agent's name, as `--author` gives it: a person (`devalbo`) or a clanker (`cl-albo1`). */
export const agentSchema = defaultBranded(
  "Agent",
  z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]{0,30}$/u, "an agent is lowercase letters, digits and dashes"),
).schema();
export type Agent = Inferred<typeof agentSchema>;

/** A slice's name: what it's for, in words. */
export const sliceNameSchema = defaultBranded("SliceName", z.string().min(1)).schema();
export type SliceName = Inferred<typeof sliceNameSchema>;

/** A slice's plan: its path in the repo (`docs/dalbo/plans/slice-001-promote-minimum.md`). */
export const planPathSchema = defaultBranded("PlanPath", z.string().min(1)).schema();
export type PlanPath = Inferred<typeof planPathSchema>;

/** Git's full hash: 40 hex digits (SHA-1), or 64 (SHA-256). */
const FULL_HASH = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;

/** A commit, as git names it in full. */
export const commitSchema = defaultBranded(
  "Commit",
  z.string().regex(FULL_HASH, "a commit is 40 or 64 hex digits"),
).schema();
export type Commit = Inferred<typeof commitSchema>;

/**
 * A file's contents as git keeps them, named in full: what a plan hashes to, committed (git can
 * hash text without writing it, so it's known before the commit is made).
 */
export const blobSchema = defaultBranded(
  "Blob",
  z.string().regex(FULL_HASH, "a blob is 40 or 64 hex digits"),
).schema();
export type Blob = Inferred<typeof blobSchema>;

/**
 * A branch's name: a label only (devalbo, 2026-12-06: "i'm wondering if commit hashes are more
 * important to record than branch names"), as `main` or `slice-003-some-short-name`. Held to what
 * git allows in one, cut to letters, digits and `._/-`: no `..` or `//`, no `-` or `/` at the
 * start, no `.` or `/` at the end, never `.lock` at the end.
 */
export const branchNameSchema = defaultBranded(
  "BranchName",
  z
    .string()
    .regex(
      /^(?![-/])(?!.*(?:\.\.|\/\/|\.lock$|[./]$))[A-Za-z0-9._/-]+$/u,
      "a branch name is letters, digits and ._/-, as git allows it",
    ),
).schema();
export type BranchName = Inferred<typeof branchNameSchema>;

/** The file a plan was given as (`--plan-from`), as given: its history before the branch. */
export const planSourceSchema = defaultBranded("PlanSource", z.string().min(1)).schema();
export type PlanSource = Inferred<typeof planSourceSchema>;

/** A note on a change to a slice: why, or what's to know. */
export const noteSchema = defaultBranded("Note", z.string().min(1)).schema();
export type Note = Inferred<typeof noteSchema>;

/** When a fact was written: ISO, in UTC (`2026-12-05T23:10:39.894Z`). */
export const atSchema = defaultBranded("FactTime", z.iso.datetime()).schema();
export type FactTime = Inferred<typeof atSchema>;

export const SLICE_STATES = [
  "planned",
  "backlog",
  "building",
  "landed-on-parent",
  "landed-on-main",
  "dropped",
] as const;
export const sliceStateSchema = z.enum(SLICE_STATES);
export type SliceState = Inferred<typeof sliceStateSchema>;

/**
 * The slice's state machine, as a type (devalbo, 2026-12-05: "state machine should map to types"):
 * the states each state can move to. Every state is a key, so one left out doesn't compile, and
 * every move is to a state that is one. The landed states are final. A slice has no state until
 * its first `slice set --state`, which may set any state it can hold (`holdsState`).
 * docs/dalbo/slice-lifecycle.md draws this table, and a test holds the drawing to it.
 *
 * Every move people make is allowed at once, not added one at a time as each is met (devalbo,
 * 2026-12-07: "get all moves implemented at once rather than trickle them in"): back to planned
 * from building, a dropped slice taken up again, and landing from planned or backlog. Some of
 * them are smells, allowed and warned as they're made (`SMELLY_MOVES`), not refused: "as long as
 * the transitions are captured, that can be assessed via reporting (although calling out smell as
 * it happens could enforce better behavior)".
 *
 * A slice ends landed, named for where its work arrived: `landed-on-parent` for a subslice whose
 * work is in its parent's branch, only as done as its parent; `landed-on-main` for a slice whose
 * work is in `main`, a subslice included when its plan sends it there. Commits and branches are
 * merged; slices land (devalbo, 2026-12-06: "maybe thinking of a slice as merged would be better as
 * "landed"? would it help preserve the slice vs branch/commit distinction?"; before it, 2026-12-05:
 * "how about subslices say merged-to-parent and slices say merged-to-main?"). Hand-off and review
 * aren't states of a slice: they're a branch's or a commit's ("a slice might be in progress, which
 * means that those states wouldn't pertain").
 */
export const SLICE_MOVES = {
  planned: ["backlog", "building", "landed-on-parent", "landed-on-main", "dropped"],
  backlog: ["planned", "building", "landed-on-parent", "landed-on-main", "dropped"],
  building: ["planned", "backlog", "landed-on-parent", "landed-on-main", "dropped"],
  "landed-on-parent": [],
  "landed-on-main": [],
  dropped: ["planned", "backlog"],
} as const satisfies { readonly [S in SliceState]: readonly SliceState[] };

/** A move the table holds: from a state, to one it can move to. */
export type SliceMove = {
  readonly [S in SliceState]: readonly [S, (typeof SLICE_MOVES)[S][number]];
}[SliceState];

/**
 * The moves allowed but smelly, warned as they're made (devalbo, 2026-12-07: "can we maintain a
 * "smelly transitions" table on the side to hold 1 & 2 and use it for user warning?"): a slice
 * landed without ever being `building`, from `planned` or from `backlog`. Each is a move the table
 * holds, or it doesn't compile.
 */
export const SMELLY_MOVES = [
  ["planned", "landed-on-parent"],
  ["planned", "landed-on-main"],
  ["backlog", "landed-on-parent"],
  ["backlog", "landed-on-main"],
] as const satisfies readonly SliceMove[];

/** Whether the move from `from` to `to` is one `SMELLY_MOVES` holds. */
export const isSmelly = (from: SliceState, to: SliceState): boolean =>
  SMELLY_MOVES.some(([smellyFrom, smellyTo]) => smellyFrom === from && smellyTo === to);

/** States only a subslice can be in: a slice at the top has no parent to land on. */
export const SUBSLICE_STATES = ["landed-on-parent"] as const satisfies readonly SliceState[];

/** Whether a slice, with a parent or not, can be in `state` at all. */
export const holdsState = (state: SliceState, hasParent: boolean): boolean =>
  hasParent || !SUBSLICE_STATES.some((only) => only === state);

/** Whether a slice in state `from` (null: none yet) can move to `to`. */
export const canMove = (from: SliceState | null, to: SliceState): boolean => {
  if (from === null) {
    return true;
  }
  const moves: readonly SliceState[] = SLICE_MOVES[from];
  return moves.includes(to);
};

/** A slice: its name, its parent (for a sub-slice) and its plan, written once when it's added. */
const slice = z.strictObject({
  repo: repoSchema,
  slice: sliceIdSchema,
  name: sliceNameSchema,
  parent: sliceIdSchema.nullable(),
  /** The plan's path in the repo, or null before there is one. */
  plan: planPathSchema.nullable(),
  at: atSchema,
});
export type Slice = Inferred<typeof slice>;

/** A change to a slice: its state, its owner, or both, with a note. Null leaves one as it was. */
const sliceUpdate = z.strictObject({
  repo: repoSchema,
  slice: sliceIdSchema,
  state: sliceStateSchema.nullable(),
  owner: agentSchema.nullable(),
  note: noteSchema.nullable(),
  at: atSchema,
});
export type SliceUpdate = Inferred<typeof sliceUpdate>;

/**
 * A slice started (slice-002's plan, Design §1): the decision `slice start` records, once, that the
 * slice starts with this plan on this branch. What git did is inferred when it's asked for, never
 * stored: the commit that adds `plan` with `planBlob` on `branch` is the start, and its parent is
 * where the branch started (devalbo, 2026-12-06: "if i didn't run the git command to get to the
 * next place, that's a bug that happens to be my fault because i failed to run it").
 */
const sliceStarted = z.strictObject({
  repo: repoSchema,
  slice: sliceIdSchema,
  /** The branch's name, a label. */
  branch: branchNameSchema,
  /**
   * The branch it starts on, a label too: `main` for a slice at the top, or its parent's recorded
   * branch (slice-002's plan, Design §1, amended: `--onto` when the parent has no start fact).
   */
  onto: branchNameSchema,
  /** The plan's path on the branch. */
  plan: planPathSchema,
  /** The plan's hash as it's to be committed, its id and short name filled in. */
  planBlob: blobSchema,
  /** The file the plan was given as. */
  from: planSourceSchema,
  at: atSchema,
});
export type SliceStarted = Inferred<typeof sliceStarted>;

export const SLICE_SCHEMAS = { slice, sliceUpdate, sliceStarted } as const;
