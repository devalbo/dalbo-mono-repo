import { type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { agentSchema, sliceIdSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-071b: `tasks.json`, the orders that `dalbo tasks` goes by, as its keeper writes them. By cl-albo1, 2026-12-31. In `packages/dalbo/src/tasks/`.
 * dalbo reads it and never writes it.
 */

/** The kinds of work a program can tell apart. Which goes before which is the file's to say, and never this list's. */
export const workKindSchema = z.enum([
  /** Somebody can't go on till it comes. A question that holds nobody up is `tidying`. */
  "answer",
  "code-review",
  "design-review",
  "sent-back",
  "under-way",
  /** A build or a design not begun. */
  "new-work",
  "tidying",
]);
export type WorkKind = Inferred<typeof workKindSchema>;

/**
 * A slice by its own id, with no dot. **A name with a dot is always read as the slice before the first dot, and the part after it:** `slice-062h.verification` is slice-062h's part
 * `verification`, though `sliceIdSchema` takes it whole. So one thing has one name here, in a line, an entry and what a message is about.
 */
export const wholeSliceSchema = sliceIdSchema.refine((slice) => !slice.includes("."), {
  error: "a slice's part is named apart from it, and not after a dot",
});

/** Who put something in the file, when, and why in their words: shown beside whatever it decides. */
const CHOSEN = {
  by: agentSchema,
  at: timestampSchema,
  because: nonEmptyFreeText("why an order was changed"),
};
/** What ends it, in words. It's shown, and ends nothing by itself: the file's keeper takes it out. */
const TILL = { till: nonEmptyFreeText("what a thing is off till").nullable() };

/** `first`: before everything, whatever kind its work is. `in-order`: where it is in the list. `put-off`: none of its work is next. */
export const slicePlaceSchema = z.enum(["first", "in-order", "put-off"]);
export const sliceOrderSchema = z.strictObject({
  slice: wholeSliceSchema,
  /** Null: for everybody. An agent's own line for a slice is used in place of everybody's. */
  agent: agentSchema.nullable(),
  place: slicePlaceSchema,
  ...CHOSEN,
  ...TILL,
});
export type SliceOrder = Inferred<typeof sliceOrderSchema>;

/** A kind of work nobody is given for now, or that one agent isn't. */
export const kindOffSchema = z.strictObject({
  kind: workKindSchema,
  /** Null: everybody. */
  agent: agentSchema.nullable(),
  ...CHOSEN,
  ...TILL,
});
export type KindOff = Inferred<typeof kindOffSchema>;

/** Only these slices are worked on for now: every other slice's work is off, `first` or not. Work about no slice stays. */
export const onlySchema = z.strictObject({
  slices: z.array(wholeSliceSchema).min(1).readonly(),
  ...CHOSEN,
  ...TILL,
});
export type Only = Inferred<typeof onlySchema>;

/** What's handed over: a slice whole, its `design`, or a part named after its id, as `held` is in `slice-049c.held`. */
export const subjectSchema = z.strictObject({
  slice: wholeSliceSchema,
  /** Null: the slice whole. */
  part: nonEmptyFreeText("a part of a slice that's handed over by itself").nullable(),
});
export type Subject = Inferred<typeof subjectSchema>;

/** Who makes a thing and who reviews it, said once, as it starts. What happens between them is read from what they write, and never from here. With no line, what's sent back is still its maker's: whoever handed it off. */
export const crewSchema = z.strictObject({
  ...subjectSchema.shape,
  makes: agentSchema,
  reviews: z.array(agentSchema).min(1).readonly(),
  /** What it waits for before it can be begun, in words. Null: it can. It's no matter once it's been handed off. */
  waitsFor: nonEmptyFreeText("what a piece of work waits for").nullable(),
  ...CHOSEN,
});
export type Crew = Inferred<typeof crewSchema>;

/** One thing an agent has to do that no message brings, as a landing. It's there till the keeper takes it out. */
export const workLineSchema = z.strictObject({
  agent: agentSchema,
  kind: workKindSchema,
  /** Null where it's about none. */
  slice: wholeSliceSchema.nullable(),
  what: nonEmptyFreeText("a piece of work, in a line"),
  waitsFor: crewSchema.shape.waitsFor,
  /** When it was put in. `at` is when it was last changed, and a change of words puts nothing behind what has waited less. */
  since: timestampSchema,
  ...CHOSEN,
});
export type WorkLine = Inferred<typeof workLineSchema>;

const onlyOnce = (words: readonly unknown[]): boolean => new Set(words).size === words.length;

/** `tasks.json`, under the JSON store's root, kept in git, and written by one keeper. Slice-067's rows take its place. */
export const ordersSchema = z.strictObject({
  /** Who writes this file, and joins what's signed off, but a design. */
  keeper: agentSchema,
  /** Every kind, once each, the first to be done first. */
  kinds: z
    .array(workKindSchema)
    .readonly()
    .refine((kinds) => onlyOnce(kinds) && kinds.length === workKindSchema.options.length, {
      error: "every kind of work has one place in the order",
    }),
  /** The highest first. A slice that isn't here comes after all that are. */
  slices: z
    .array(sliceOrderSchema)
    .readonly()
    .refine((slices) => onlyOnce(slices.map(({ slice, agent }) => `${agent ?? "*"} ${slice}`)), {
      error: "a slice has one place in the order, and one more for each agent",
    }),
  off: z.array(kindOffSchema).readonly(),
  only: onlySchema.nullable(),
  crews: z
    .array(crewSchema)
    .readonly()
    .refine((crews) => onlyOnce(crews.map(({ slice, part }) => `${slice} ${part ?? ""}`)), {
      error: "a slice, or a part of one, has one line of who makes it",
    }),
  work: z.array(workLineSchema).readonly(),
});
export type Orders = Inferred<typeof ordersSchema>;
