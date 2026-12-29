import { counted, defaultBranded, type Inferred, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { testNameSchema } from "#src/expected/writtenOff.contract.ts";
import { TAG_GROUPS } from "#src/tags/tags.contract.ts";

/**
 * slice-041: a test of what isn't built yet, let by only while it fails for that. By cl-albo1, 2026-12-29. In `packages/vitest-preset/src/expected/`, beside what refuses a test
 * marked as failing. It knows no command, store or system: whoever has the thing says it isn't built.
 */

/** What brings a thing that isn't built: a slice or a backlog item, as `blocked-by:` takes. The value of the new tag, `not-built:`. */
export const broughtBySchema = defaultBranded(
  "BroughtByTagValue",
  TAG_GROUPS["blocked-by"],
).schema();
export type BroughtBy = Inferred<typeof broughtBySchema>;

/** A thing there's no code for: its name in words, as "jujutsu's package", and what brings it. */
export const nothingBuiltSchema = z.strictObject({
  what: shownWordsSchema,
  broughtBy: broughtBySchema,
});
export type NothingBuilt = Inferred<typeof nothingBuiltSchema>;
/**
 * Thrown where such a thing is asked for, and nowhere else. It's known by `nothingBuilt`, and never by its words, which are `letByAnswerSchema`'s note.
 */
export interface NothingBuiltError extends Error {
  readonly name: "NothingBuiltError";
  readonly nothingBuilt: NothingBuilt;
}
/** Makes one: `new NothingBuiltError(…)`. */
export type NothingBuiltErrorMade = new (nothingBuilt: NothingBuilt) => NothingBuiltError;

/** How a tagged test ended, as its last `After` finds it. */
export const taggedEndSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("passed") }),
  z.strictObject({ is: z.literal("nothing-built"), found: nothingBuiltSchema }),
  z.strictObject({ is: z.literal("other") }),
]);
export type TaggedEnd = Inferred<typeof taggedEndSchema>;
/** An error as Vitest keeps it on a test: the step's words are put before those it was thrown with, and its own fields stay. */
export interface ErrorKept {
  readonly message: Error["message"];
  readonly nothingBuilt?: z.input<typeof nothingBuiltSchema>;
}
/** None: `passed`. One alone, with `nothingBuilt`, whose words end as it was thrown: `nothing-built`. Any other is `other`, as where a hook threw beside it, or added to its words. */
export type EndOf = (errors: readonly ErrorKept[]) => TaggedEnd;

/** `let-by`: skipped, with `note`. `passes-now`: made to fail, with `note`, which says to take the tag off. `as-it-ended`: a failure like any. */
export const letByAnswerSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("let-by"), note: shownWordsSchema }),
  z.strictObject({ is: z.literal("passes-now"), note: shownWordsSchema }),
  z.strictObject({ is: z.literal("as-it-ended") }),
]);
/** Let by only where what isn't built is brought by the tag's own slice or item. */
export type LetBy = (tag: BroughtBy, end: TaggedEnd) => Inferred<typeof letByAnswerSchema>;

/** What the `After` puts on the test's own `meta` before it skips it. By this it's counted, since the note is lost where a row fails at its last step. */
export const letByMarkSchema = z.strictObject({ letBy: broughtBySchema });
export type LetByMark = Inferred<typeof letByMarkSchema>;

/** The run's end: how many were let by, for each thing they wait for, in the order of its name. A row counts once in each project it ran in. */
export const waitingForSchema = z.strictObject({
  broughtBy: broughtBySchema,
  tests: counted("tests let by, waiting for one thing to be built", z.int().positive()),
});
export type WaitingFor = Inferred<typeof waitingForSchema>;

/** A tagged test that ran, as the run's end has it. `mark` is null where its `meta` has none. */
export const taggedRanSchema = z.strictObject({
  test: testNameSchema,
  tag: broughtBySchema,
  state: z.enum(["passed", "failed", "skipped"]),
  mark: letByMarkSchema.nullable(),
});
export type TaggedRan = Inferred<typeof taggedRanSchema>;
/** `unjudged`: each that neither failed nor has the mark: it passed, or skipped itself. Any fails the run, by name. */
export type AtTheRunsEnd = (ran: readonly TaggedRan[]) => {
  readonly waiting: readonly WaitingFor[];
  readonly unjudged: readonly TaggedRan[];
};
