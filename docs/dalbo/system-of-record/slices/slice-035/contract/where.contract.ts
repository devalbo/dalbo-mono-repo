import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type Part,
  partSchema,
  type SliceId,
  sliceIdSchema,
  type SliceState,
  sliceStateSchema,
} from "dalbo-facts";
import {
  placeNameSchema,
  type Workflow,
  workflowFaultSchema,
  workLineSchema,
} from "../../workspace/workflows.contract.ts";
import { type Acts, type FindingSeen, signOffSeenSchema } from "./seen.contract.ts";

/**
 * Goes in `packages/dalbo/src/commands/acts/`.
 *
 * Where a slice is, worked out from its acts by its workflow's stages. The rule is in `contract.md`, "Where a slice is".
 */

/** Where a place is on the way, which says what may be stored beside it. The names are the workflow's. */
export const standingSchema = z.enum([
  "before-work",
  "in-work",
  /** Its work whole, and nobody has signed it off. */
  "after-work",
  /** Signed off, or approved. */
  "signed",
  /** A slice's with parts, worked out from them (`FromParts`): the two names dalbo has of its own. */
  "parts-landed",
  "backlog",
]);
export type Standing = Inferred<typeof standingSchema>;
export const sliceSeenSchema = z.strictObject({
  slice: sliceIdSchema,
  /**
   * One; or one a half, by the names its workflow gives them. Empty when no act has said anything, but for a slice with
   * parts, whose rule needs none (cl-rp1/298#2); and when what's stored speaks for itself.
   */
  places: z.array(
    z.strictObject({
      line: workLineSchema.nullable(),
      place: placeNameSchema,
      standing: standingSchema,
    }),
  ),
  /** Why its workflow can't be read: no place then, and `place not known` (cl-vk7/334#6). */
  notKnown: workflowFaultSchema.nullable(),
  /** Its place is worked out from its parts, and is shown so: `building (from its parts)`. */
  fromParts: z.boolean(),
  /** A part with no end of its own, its parent ended: `landed-on-main (with slice-012)`. */
  endedWithParent: sliceStateSchema.nullable(),
  stored: sliceStateSchema.nullable(),
  /**
   * `signed`: which parts after the work still wait for one. One that has a hand-off, only where it was made
   * (cl-ops1/287#7); one `onlyForMain`, only where the slice's target is
   * `main` (cl-ops1/289#2). Empty for one stored as landed, on its parent or on `main` (cl-ops1/290#1).
   */
  toSign: z.array(partSchema),
  /** Beside its own place, its parts that haven't ended or been parked (cl-ops1/287#6). */
  partsUnfinished: z.array(sliceIdSchema),
  /** What's stored isn't among `STORED_AT` for one of its places: both are shown. */
  disagree: z.boolean(),
});

const UNDER_WAY = ["building", "backlog", "dropped"] as const;
/**
 * The stored states that can be so at each place; any other disagrees (cl-rv1/374#8). A slice put back or dropped keeps
 * its acts, so `backlog` and `dropped` agree with all. One with nothing stored, or no act, never disagrees.
 */
export const STORED_AT: Readonly<Record<Standing, readonly SliceState[]>> = {
  /** `building` too: a design may be sent back once it's being built. */
  "before-work": ["planned", ...UNDER_WAY],
  "in-work": UNDER_WAY,
  "after-work": UNDER_WAY,
  /**
   * `landed-on-main` too, till slice-003c records the user's approval of a landing; and `landed-on-parent`: an approval
   * for main doesn't stop its parent taking it first (cl-rv1/377#5).
   */
  signed: [...UNDER_WAY, "landed-on-parent", "landed-on-main"],
  "parts-landed": [...UNDER_WAY, "landed-on-parent", "landed-on-main"],
  backlog: ["planned", ...UNDER_WAY],
};
/**
 * The parts an open finding that blocks takes down, unless it's set aside: the one it's on (cl-rv1/376#1), and each whose
 * `takenDownBy` has its reason. Where lines side by side each have one, as the halves' plans do, only that of the line the
 * finding's part is in; or all, where it's in none.
 */
export type TakesDown = (
  workflow: Workflow,
  finding: Pick<FindingSeen, "part" | "reason">,
) => readonly Part[];
/** All it's worked out from. Which place, by what, is the rule in `contract.md`, "Where a slice is". */
export interface WhereAsked {
  readonly slice: SliceId;
  readonly acts: Acts;
  readonly findings: readonly FindingSeen[];
  readonly signOffs: readonly Inferred<typeof signOffSeenSchema>[];
  readonly stored: SliceState | null;
  /** Whether it has a `sliceStartedOnBranch`. */
  readonly started: boolean;
  /** Its own, or the one it was read as (`WhichWorkflow`). */
  readonly workflow: Workflow;
  /** Whether its target is `main` (`TargetOf`). */
  readonly forMain: boolean;
  /** Its other subslices. A purpose one is its own work, and no part. */
  readonly parts: readonly PartSlice[];
  readonly parentStored: SliceState | null;
}
export interface PartSlice {
  readonly slice: SliceId;
  readonly started: boolean;
  readonly stored: SliceState | null;
}
/**
 * How a part stands. `landed`, `dropped`, `parked` (stored `backlog`): by what's stored. Else `under-way`, started or
 * stored `building`; else `waiting`.
 */
export type PartStands = (
  part: PartSlice,
) => "landed" | "dropped" | "parked" | "under-way" | "waiting";
/**
 * A slice's place from its parts, where neither what's stored nor its own work has said it: devalbo's rule of 2026-12-15
 * (slice-003a2b's Design 11, at `98a565fc`), the first that holds. Null: some wait, so its own design's place, if any.
 */
export type FromParts = (
  stands: readonly ReturnType<PartStands>[],
) => "building" | "parts-landed" | "backlog" | null;
export type WhereSliceIs = (asked: WhereAsked) => Inferred<typeof sliceSeenSchema>;
