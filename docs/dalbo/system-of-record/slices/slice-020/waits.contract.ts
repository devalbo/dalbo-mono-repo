import type { Message } from "@optique/core/message";
import { defaultBranded, type Inferred } from "dalbo-brands";
import {
  becauseFreeTextSchema,
  blockIdSchema,
  sliceIdSchema,
  sliceStateSchema,
  slikIdSchema,
} from "dalbo-facts";
import type { DalboFacts, FactType, StoredOf } from "dalbo-facts";
import { z } from "zod";
import { slicePartsSchema } from "../views/view.contract.ts";

/**
 * slice-020: what each slice waits for. By cl-albo1, 2026-12-23. Pure, over rows; in `packages/dalbo/src/waits/`.
 * The build implements each type as `export const <name>: <Type> = …`, and imports these schemas, never writes them again.
 */

/** What a slice may wait for: another slice, or a message that asks something. */
export const waitedForSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("slice"), slice: sliceIdSchema }),
  z.strictObject({ kind: z.literal("message"), slik: slikIdSchema }),
]);
export type WaitedFor = Inferred<typeof waitedForSchema>;

/** * Where what's waited for stands. `met`: a slice landed where the waiting one can use it, itself or by its parts, or a
 * message nobody owes an answer. `dropped`: not while it stays so, and the link is likely to be taken back.
 */
export const standsSchema = z.enum(["met", "not-yet", "dropped"]);
export type Stands = Inferred<typeof standsSchema>;

/** One link that stands: recorded and not taken back. `through` is the parent whose link it is; null for its own. */
export const waitSchema = z.strictObject({
  link: blockIdSchema,
  slice: sliceIdSchema,
  waitsFor: waitedForSchema,
  because: becauseFreeTextSchema.nullable(),
  through: sliceIdSchema.nullable(),
  stands: standsSchema,
  /** The state of the slice waited for; null for a message, and for a slice with no state. */
  state: sliceStateSchema.nullable(),
});
export type Wait = Inferred<typeof waitSchema>;

type Rows<K extends FactType<DalboFacts>> = readonly StoredOf<DalboFacts, K>[];
/** The rows these are worked out from, this repo's alone. `answered` is asked of `sliks/queries/`, as `owed` is. */
export interface WaitRows {
  readonly rowBlocked: Rows<"rowBlocked">;
  readonly rowUnblocked: Rows<"rowUnblocked">;
  readonly sliceAdded: Rows<"sliceAdded">;
  readonly sliceStateSet: Rows<"sliceStateSet">;
  readonly sliceStartedOnBranch: Rows<"sliceStartedOnBranch">;
  /** A superseded message is in it once the last of those that took its place is answered. */
  readonly answered: ReadonlySet<Inferred<typeof slikIdSchema>>;
}

/** Every link that stands, a slice's own, then its parents' from the nearest up; each group by when it was linked, then its id. */
export type WaitsOf = (rows: WaitRows, slice: Inferred<typeof sliceIdSchema>) => readonly Wait[];
/** The other way: every slice that waits for this, by its id, each once. `deep` follows the links all the way. */
export type WaitingFor = (
  rows: WaitRows,
  on: WaitedFor,
  deep: boolean,
) => readonly Inferred<typeof sliceIdSchema>[];

/** One step of a loop: `from` waits for `to` by a link of its own, or has it as a part, or is a part of it. */
export const loopStepSchema = z.strictObject({
  from: sliceIdSchema,
  to: sliceIdSchema,
  by: z.enum(["link", "has-part", "is-part"]),
});
export type LoopStep = Inferred<typeof loopStepSchema>;
/**
 * The loop a link would close, from what'd be waited for back round to the slice; empty for a slice and itself; null
 * where there's none. The edges are the contract's, "A loop": the shortest, then the first by id.
 */
export type LoopOf = (
  rows: WaitRows,
  slice: Inferred<typeof sliceIdSchema>,
  waitsFor: Inferred<typeof sliceIdSchema>,
) => readonly LoopStep[] | null;

export const waitingCountSchema = defaultBranded("WaitingCount", z.int().nonnegative()).schema();
/** One slice that can start. `waiting`: how many open slices wait for it, all the way down, each once. */
export const readySchema = z.strictObject({
  slice: sliceIdSchema,
  waiting: waitingCountSchema,
  /** Its own parts, a purpose's not counted: slice-039's, and counted by its function. */
  parts: slicePartsSchema,
});
export type Ready = Inferred<typeof readySchema>;
/** Every slice that can start: the most waited for first, then the one added first, then by its id. */
export type ReadyOf = (rows: WaitRows) => readonly Ready[];

/** What `slice start` asks before anything else is checked or written. `reason` is `--reason`. */
export type MayStart = (
  waits: readonly Wait[],
  reason: Inferred<typeof becauseFreeTextSchema> | null,
) =>
  | { readonly kind: "starts" }
  | { readonly kind: "starts-early"; readonly unmet: readonly Wait[] }
  | { readonly kind: "reason-not-needed" }
  | { readonly kind: "still-waiting"; readonly unmet: readonly Wait[] };

/** What a slice waits for, as `slices` says it on its line: what isn't met alone; null where nothing is unmet. */
export type WaitsSaid = (waits: readonly Wait[]) => Message | null;

/** The refusals this slice adds to `ERROR_CODES`. */
export const WAITS_ERROR_CODES = [
  "ASKS_NOTHING",
  "LINK_NOT_FOUND",
  "SLICE_ENDED",
  "STILL_WAITING",
  "WAITS_IN_A_LOOP",
] as const;
