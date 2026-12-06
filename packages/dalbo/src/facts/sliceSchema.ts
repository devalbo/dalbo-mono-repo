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
 * number level never starts with 0. Groups: the top-level number, then the levels below it. The
 * rest of what an id means (its parent, its depth, its next child) is in commands/sliceIds.ts.
 */
export const SLICE_ID = /^slice-(\d{3,})((?:[a-z](?:[1-9]\d*[a-z])*(?:[1-9]\d*)?)?)$/u;

export const sliceIdSchema = defaultBranded(
  "SliceId",
  z
    .string()
    .regex(
      SLICE_ID,
      "a slice id is slice- and three digits, then a level per step down, alternating a letter and a number (slice-273, slice-273c, slice-273c2)",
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

/** An agent's name, as `--author` gives it: a person (`devalbo`) or a clanker (`clanker-d-albo-1`). */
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
 * every move is to a state that is one. The landed states and `dropped` are final. A slice has no
 * state until its first `slice set --state`, which may set any state it can hold (`holdsState`).
 * docs/dalbo/slice-lifecycle.md draws this table, and a test holds the drawing to it.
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
  planned: ["backlog", "building", "dropped"],
  backlog: ["planned", "building", "dropped"],
  building: ["landed-on-parent", "landed-on-main", "backlog", "dropped"],
  "landed-on-parent": [],
  "landed-on-main": [],
  dropped: [],
} as const satisfies { readonly [S in SliceState]: readonly SliceState[] };

/** A move the table holds: from a state, to one it can move to. */
export type SliceMove = {
  readonly [S in SliceState]: readonly [S, (typeof SLICE_MOVES)[S][number]];
}[SliceState];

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

export const SLICE_SCHEMAS = { slice, sliceUpdate } as const;
