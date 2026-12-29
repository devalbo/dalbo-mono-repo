import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { sliceIdSchema } from "dalbo-facts";
import { z } from "zod";
import type { SliceFacts } from "../../commands/sliceView.ts";
import {
  broughtBySchema,
  roadmapHoleColumnSchema,
  roadmapHoleListedSchema,
} from "../../pages/views/view.contract.ts";
import type { Landing, LandingAsks } from "../landing/landing.contract.ts";

/**
 * slice-041: a test of what isn't built yet, let by. By cl-albo1, 2026-12-23, from cl-rv1's `checks/qualified.contract.ts`,
 * which its checks were written from. In `packages/dalbo/src/facts/notBuilt/`, to the line that says otherwise: no command's, so each that says "not built yet" asks it.
 */

/** A command, or a command's option, that's planned: `next`, `slice link`, `next --all`. */
export const plannedCommandSchema = defaultBranded(
  "PlannedCommand",
  z.string().regex(/^[a-z][a-z-]*(?: [a-z][a-z-]*)*(?: --[a-z][a-z-]*)?$/u),
).schema();
export type PlannedCommand = Inferred<typeof plannedCommandSchema>;

/**
 * slice-039's one list, commands in it too: once this is built it's the only one, and `NotBuiltYet` takes the place of `HolesStanding`.
 */
export const notBuiltThingSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("column"), ...roadmapHoleListedSchema.shape }),
  z.strictObject({
    is: z.literal("command"),
    command: plannedCommandSchema,
    broughtBy: broughtBySchema,
  }),
]);
export type NotBuiltThing = Inferred<typeof notBuiltThingSchema>;

/**
 * Where what brings a thing stands. In place of `broughtStandsSchema`, which goes; the three taken from `view.contract.ts` above move here as they are, and it takes them from here.
 *
 * - `overdue`: its slice has landed on `main`, and the thing is still listed. `merged-still-open`: all that slice has is on `main`, and nobody has said it's landed.
 * - `not-here`: the list's row isn't in this store: another repo's, shown as `to-come`; in dalbo's own, a finding of the daily.
 * - `not-known`: version control couldn't answer. Shown with what brings it from the list alone, and never as well by the daily.
 */
export const notBuiltStandsSchema = z.enum([
  "to-come",
  "merged-still-open",
  "overdue",
  "dropped",
  "no-slice",
  "not-here",
  "not-known",
]);
export type NotBuiltStands = Inferred<typeof notBuiltStandsSchema>;
export type NotBuiltStanding = NotBuiltThing & { readonly stands: NotBuiltStands };
/**
 * **The one query of what isn't built yet:** a planned command's refusal, the roadmap's holes and the daily ask it, and only show what it gives, in the list's order.
 * Whether a slice has landed is `landingsOf`'s, by `asks`, the interface to version control: it names no system, and runs none. Where that throws, each thing whose
 * slice is here is `not-known`, and this doesn't throw. A slice is looked up by its row, as another repo has a `slice-020` of its own.
 */
export type NotBuiltYet = (
  asks: LandingAsks,
  facts: SliceFacts,
  list: readonly NotBuiltThing[],
) => Promise<readonly NotBuiltStanding[]>;

/** One word of what was typed after `dalbo`. */
export const typedWordSchema = defaultBranded("TypedWord", z.string().min(1)).schema();
/** What was typed, against the list: the planned thing it names, the longest that fits; null for a word nobody planned. */
export type PlannedIn = (
  typed: readonly Inferred<typeof typedWordSchema>[],
  list: readonly NotBuiltThing[],
) => Extract<NotBuiltThing, { readonly is: "command" }> | null;

// ---- From here on, the tests' own: in dalbo's `tests/helpers/`, beside the hook, never in `src/` (cl-vk7/363#2).

/**
 * What a step found, on the error it throws. The hook reads this and never the error's words. A step that asks about a
 * column that's built puts none on its error, so it never qualifies.
 */
export const stepFoundSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("cell"),
    column: roadmapHoleColumnSchema,
    found: defaultBranded("CellFound", z.string()).schema(),
  }),
  z.strictObject({
    is: z.literal("answer"),
    found: defaultBranded("AnswerFound", z.string()).schema(),
  }),
]);
export type StepFound = Inferred<typeof stepFoundSchema>;

/** How a tagged scenario ended, as the hook sees it. `failed` with no `found` is a crash, a timeout, or another step's. */
export type TaggedEnd =
  | { readonly is: "passed" }
  | {
      readonly is: "failed";
      readonly at: "given" | "when" | "then";
      readonly found: StepFound | null;
      /** Another hook found something too, as the stores compared: it adds its words to the step's own error. */
      readonly alsoFound: boolean;
    };
/** Let by, or why not. */
export type LetBy = (
  slice: Inferred<typeof sliceIdSchema>,
  end: TaggedEnd,
  list: readonly NotBuiltThing[],
) =>
  | { readonly is: "let-by" }
  | {
      readonly is: "refused";
      readonly why:
        | "passes-now"
        | "not-at-a-then"
        | "found-something-else"
        | "another-slices"
        | "something-else-too";
    };

/** The run's end: how many wait, by slice, a scenario once and not once a store set. */
export const waitingBySliceSchema = z.strictObject({
  slice: sliceIdSchema,
  scenarios: counted("scenarios let by, waiting for a slice", z.int().positive()),
});
export type WaitingBySlice = Inferred<typeof waitingBySliceSchema>;

/** A test that names a slice as still to come, by its tag, for the daily. What the list names is the query's to say. */
export const namesToComeSchema = z.strictObject({
  slice: sliceIdSchema,
  by: defaultBranded("NamedBy", z.string().min(1)).schema(),
});
export type NamesToCome = Inferred<typeof namesToComeSchema>;
/**
 * The daily's findings: each naming whose slice isn't open, and why. None is right. `landings` is
 * slice-059's answer for each slice named; one with no key isn't in the store, `not-there`. `merged-still-open` is one where its
 * `line` is `main`; on another line it's still to come, as `landed-on-slice` is. `purpose` never comes here: a tag that names one is refused.
 */
export type NoLongerToCome = (
  naming: readonly NamesToCome[],
  landings: ReadonlyMap<Inferred<typeof sliceIdSchema>, Landing>,
) => readonly (NamesToCome & {
  readonly why: "landed-on-main" | "merged-still-open" | "dropped" | "not-there";
})[];
