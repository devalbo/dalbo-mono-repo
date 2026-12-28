import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { sliceIdSchema, type SliceState } from "dalbo-facts";
import { z } from "zod";
import {
  broughtBySchema,
  roadmapHoleColumnSchema,
  roadmapHoleListedSchema,
} from "./view.contract.ts";

/**
 * slice-041: a test of what isn't built yet, let by. By cl-albo1, 2026-12-23, from cl-rv1's `checks/qualified.contract.ts`,
 * which its checks were written from. In `packages/dalbo/src/pages/views/`, to the line that says otherwise.
 */

/** A command, or a command's option, that's planned: `next`, `slice link`, `next --all`. */
export const plannedCommandSchema = defaultBranded(
  "PlannedCommand",
  z.string().regex(/^[a-z][a-z-]*(?: [a-z][a-z-]*)*(?: --[a-z][a-z-]*)?$/u),
).schema();
export type PlannedCommand = Inferred<typeof plannedCommandSchema>;

/**
 * slice-039's one list, commands in it too: once this is built it's the only one, and `HolesStanding` is given its columns.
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

/** What names a slice as still to come, for the daily: a test by its tag, or the list by its column or command. */
export const namesToComeSchema = z.strictObject({
  slice: sliceIdSchema,
  by: defaultBranded("NamedBy", z.string().min(1)).schema(),
});
export type NamesToCome = Inferred<typeof namesToComeSchema>;
/**
 * The daily's findings: each naming whose slice isn't open, and why. None is right. In `states`, null is a slice there with
 * no state, which is open; one with no key isn't in the store, `not-there`.
 */
export type NoLongerToCome = (
  naming: readonly NamesToCome[],
  states: ReadonlyMap<Inferred<typeof sliceIdSchema>, SliceState | null>,
) => readonly (NamesToCome & { readonly why: "landed-on-main" | "dropped" | "not-there" })[];
