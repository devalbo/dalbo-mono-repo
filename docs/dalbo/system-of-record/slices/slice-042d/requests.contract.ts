import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import { agentSchema, type durationMsSchema, sliceIdSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";
import type { SlikRows } from "#src/pages/sliks.ts";
import { slikNamedSchema } from "#src/pages/templates/slikShapes.ts";

/**
 * slice-042d: the net's tokens as text. By cl-albo1, 2026-12-29. In `packages/dalbo/src/pages/views/requests/`. Pure, over rows and the monitors' files.
 * **It imports neither `sliks/queries/sliks.ts` nor the monitor's `Wakes`:** it's what they're checked by.
 */

/** A request that's with a clanker. */
export const tokenSchema = z.strictObject({
  agent: agentSchema,
  message: slikNamedSchema,
  /** `in-its-place`: it asks nothing, and replaces one that was seen and owed; it goes once it's seen. */
  why: z.enum(["asks", "in-its-place"]),
  at: timestampSchema,
  /** Null: not seen, so a waiting monitor should wake by it. */
  seenAt: timestampSchema.nullable(),
  /** Null where it names no slice. */
  about: sliceIdSchema.nullable(),
});
export type Token = Inferred<typeof tokenSchema>;

/** A monitor by its id: slice-042a's `monitorIdSchema`, which isn't on `main` yet, stands here. */
const monitorSchema = shownWordsSchema;
const ofAToken = { at: timestampSchema, agent: agentSchema, message: slikNamedSchema };
/** One thing that happened. At one moment, in the order here, and then by the row's id. */
export const stepSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("asked"), ...ofAToken }),
  z.strictObject({ is: z.literal("replaced"), ...ofAToken, by: slikNamedSchema }),
  /** It asks nothing, and `instead`, which it replaced, is seen and owed: from the later of its sending and that one's being seen. None where it's seen itself by then, or that one answered or declined. */
  z.strictObject({ is: z.literal("in-its-place"), ...ofAToken, instead: slikNamedSchema }),
  /** Before `seen`: a wake's own poll marks what woke it. */
  z.strictObject({
    is: z.literal("woke"),
    at: timestampSchema,
    agent: agentSchema,
    monitor: monitorSchema,
    by: z.array(slikNamedSchema).min(1),
  }),
  z.strictObject({ is: z.literal("seen"), ...ofAToken }),
  /** The first response its clanker gave, where that's `declined`; one after it changes nothing. */
  z.strictObject({ is: z.literal("declined"), ...ofAToken }),
  z.strictObject({ is: z.literal("answered"), ...ofAToken, by: slikNamedSchema }),
  /** An `in-its-place` one, not seen, whose `instead` has been answered or declined: it wakes nobody now. */
  z.strictObject({ is: z.literal("place-gone"), ...ofAToken, instead: slikNamedSchema }),
]);
export type Step = Inferred<typeof stepSchema>;

/** Every step there is, the first first. `woke` comes from the monitors' files, and is put among them by its time. */
export type StepsOf = (rows: SlikRows) => readonly Step[];
/** What's there once these have happened: the steps up to a time give that time's, and all of them give now's. */
export type TokensAfter = (steps: readonly Step[]) => readonly Token[];

/** How much of a replay: one of the two, always. */
export const replayForSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("steps"),
    many: counted("steps to replay", z.int().min(1).max(10_000)),
  }),
  z.strictObject({ is: z.literal("until"), at: timestampSchema }),
]);
export type ReplayFor = Inferred<typeof replayForSchema>;
/** Those at `from` or later, as many or as long as asked. */
export type Replayed = (
  steps: readonly Step[],
  from: Inferred<typeof timestampSchema>,
  asked: ReplayFor,
) => readonly Step[];

const ofAWake = { monitor: monitorSchema, agent: agentSchema, at: timestampSchema };
/** Where a monitor did otherwise than the tokens say. `at` is the wake's, or when it had waited as long as it may. */
export const otherwiseSchema = z.discriminatedUnion("is", [
  /** `message` was in its `by`, and was no token, not seen, at `at`, nor became one before it was printed. */
  z.strictObject({ is: z.literal("wake-with-no-token"), ...ofAWake, message: slikNamedSchema }),
  /** There at `at`, not in its `by`, and still not seen as it was printed. */
  z.strictObject({ is: z.literal("left-out-of-a-wake"), ...ofAWake, token: tokenSchema }),
  /** In a stretch whose two ends are known: its start to its first wake, and its last. */
  z.strictObject({ is: z.literal("waited-past"), ...ofAWake, token: tokenSchema }),
  /** Its poll was never printed, for as long as a monitor may take: nobody was woken. */
  z.strictObject({ is: z.literal("reached-nobody"), ...ofAWake }),
  /** In the `by` of two printed wakes: `at` is the second's. */
  z.strictObject({ is: z.literal("woke-twice"), ...ofAWake, message: slikNamedSchema }),
]);
export type Otherwise = Inferred<typeof otherwiseSchema>;

const manySchema = counted("messages of a kind that's no fault", z.int().nonnegative());
/** The tokens held to what the monitors did. */
export const comparedSchema = z.strictObject({
  wakes: counted("wakes looked at", z.int().nonnegative()),
  otherwise: z.array(otherwiseSchema),
  /** Not in a wake's `by`, and marked seen by its poll. */
  shownByItsPoll: manySchema,
  /** Would be listed, but the request or the mark is from less than one look before the wake: a row's time is from before it can be read. */
  tooCloseToTell: manySchema,
  /** The start of the first monitor whose file is kept: before it, nothing can be said. Null: there's none. */
  knownSince: timestampSchema.nullable(),
});
export type Compared = Inferred<typeof comparedSchema>;

/** Both from the workspace's `clankerMonitor`, with no knob of its own. */
export interface ComparedBy {
  readonly now: Inferred<typeof timestampSchema>;
  /** One look: within this of a wake, it's too close to tell. */
  readonly lookEveryMs: Inferred<typeof durationMsSchema>;
  /** The looks that make a monitor lost, or the refused ones that make it give up, whichever is more. */
  readonly mayTakeMs: Inferred<typeof durationMsSchema>;
}
