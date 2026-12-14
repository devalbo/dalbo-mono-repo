import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  agentSchema,
  atSchema,
  blobSchema,
  branchNameSchema,
  noteSchema,
  planPathSchema,
  planSourceSchema,
  repoSchema,
  sliceIdSchema,
  sliceNameSchema,
  sliceStateSchema,
} from "../sliceSchema.ts";

/**
 * Version 1's three facts (slice-001 to slice-003a2d), kept to read a store they wrote and nothing
 * else (slice-003a2a, implementation 11): frozen, their shapes exactly the archive's, so a fact's
 * content id is the one the archive computes. Only the migration reads through them, and one test
 * helper, `tests/helpers/versionOne.ts`, which makes the old stores the checks bring up.
 */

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

/** Version 1's facts, by type: what a version-1 store holds. */
export const V1_FACTS = { slice, sliceUpdate, sliceStarted } as const;
export type V1Facts = typeof V1_FACTS;
