import { counted, type Inferred, nonEmptyFreeText, type ShownWords } from "dalbo-brands";
import { agentSchema, sliceIdSchema, type sliceStateSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";
import { slikNamedSchema } from "#src/pages/templates/slikShapes.ts";

/**
 * slice-071b: `dalbo tasks <agent>`, what a clanker does next, in order, and why each thing is where it is. By cl-albo1, 2026-12-30.
 * In `packages/dalbo/src/tasks/`. Pure, over the requests, the slices and one file of orders. It writes nothing.
 */

/** The kinds of work a program can tell apart. Which goes before which is the file's to say, and never this list's. */
export const workKindSchema = z.enum([
  "answer",
  "code-review",
  "design-review",
  "sent-back",
  "under-way",
  "new-build",
  "tidying",
]);
export type WorkKind = Inferred<typeof workKindSchema>;

/** Who put something in the file, when, and why in their words: shown beside whatever it decides. */
const CHOSEN = {
  by: agentSchema,
  at: timestampSchema,
  because: nonEmptyFreeText("why an order was changed"),
};
/** What ends it, in words. It's shown, and ends nothing by itself: whoever keeps the file takes it out. */
const TILL = { till: nonEmptyFreeText("what a thing is off till").nullable() };

/** `first`: before everything, whatever kind its work is. `in-order`: where it is in the list. `put-off`: none of its work is next. */
export const slicePlaceSchema = z.enum(["first", "in-order", "put-off"]);
export const sliceOrderSchema = z.strictObject({
  slice: sliceIdSchema,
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

/** Who does what on a slice, till slice-067 keeps it as rows. */
export const sliceWorkerSchema = z.strictObject({
  slice: sliceIdSchema,
  agent: agentSchema,
  does: z.enum(["builds", "designs"]),
  ...CHOSEN,
});
export type SliceWorker = Inferred<typeof sliceWorkerSchema>;

/** A request's kind, told by hand where its message doesn't say: for the messages from before it was asked for. */
export const kindToldSchema = z.strictObject({
  message: slikNamedSchema,
  agent: agentSchema,
  kind: workKindSchema,
  ...CHOSEN,
});
export type KindTold = Inferred<typeof kindToldSchema>;

const onlyOnce = (words: readonly unknown[]): boolean => new Set(words).size === words.length;

/** `tasks.json`, under the JSON store's root, kept in git. Slice-067's rows take its place. */
export const ordersSchema = z.strictObject({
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
    .refine((slices) => onlyOnce(slices.map(({ slice }) => slice)), {
      error: "a slice has one place in the order",
    }),
  off: z.array(kindOffSchema).readonly(),
  workers: z.array(sliceWorkerSchema).readonly(),
  told: z.array(kindToldSchema).readonly(),
});
export type Orders = Inferred<typeof ordersSchema>;

/** What a piece of work comes from: a request that isn't answered, or a slice its agent is on. */
export const pieceFromSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("request"), message: slikNamedSchema }),
  z.strictObject({ is: z.literal("slice") }),
]);

/** One thing for one agent to do. */
export const pieceSchema = z.strictObject({
  agent: agentSchema,
  /** Null: it can't be told. It goes before every kind that can, and says so, so it's looked at and never lost. */
  kind: workKindSchema.nullable(),
  /** Null where it's about none. */
  slice: sliceIdSchema.nullable(),
  what: nonEmptyFreeText("a piece of work, in a line"),
  from: pieceFromSchema,
  since: timestampSchema,
});
export type Piece = Inferred<typeof pieceSchema>;

/** A request as slice-042d has it, with its message's `## Entries`. Its kind is what an entry says it is, `- request, code-review: …`, or `told`, and is never guessed from other words. */
export interface RequestHeld {
  readonly agent: Inferred<typeof agentSchema>;
  readonly message: Inferred<typeof slikNamedSchema>;
  readonly at: Inferred<typeof timestampSchema>;
  readonly about: Inferred<typeof sliceIdSchema> | null;
  readonly entries: readonly ShownWords[];
}
export interface SliceHeld {
  readonly slice: Inferred<typeof sliceIdSchema>;
  readonly state: Inferred<typeof sliceStateSchema> | null;
  /** When it came to that state, or was added. */
  readonly since: Inferred<typeof timestampSchema>;
}
export const agedSchema = counted("requests about slices that have ended", z.int().nonnegative());
export interface Pieces {
  readonly pieces: readonly Piece[];
  /** Requests never answered, about a slice that has landed or was dropped: no work, and counted so that it's seen. */
  readonly ended: Inferred<typeof agedSchema>;
}
export type PiecesOf = (
  requests: readonly RequestHeld[],
  slices: readonly SliceHeld[],
  orders: Orders,
) => Pieces;

/** The rule to start from, and the other: which wins where a kind's place and a slice's disagree. */
export const ruleSchema = z.enum(["kind-wins", "slice-wins"]);
export type Rule = Inferred<typeof ruleSchema>;

/** What set it apart from the one above it; for the top one, from the one below. `only`: there's no other. */
export const decidedBySchema = z.enum([
  "slice-is-first",
  "kind-not-known",
  "kind",
  "slice",
  "waited-longer",
  "only",
]);
export interface Placed {
  readonly piece: Piece;
  readonly decidedBy: Inferred<typeof decidedBySchema>;
  /** Its slice's line in the file, and so who put it there. Null where it has none. */
  readonly sliceOrder: SliceOrder | null;
}
/** Not handed out: by its kind, or by its slice. */
export type Off =
  | { readonly piece: Piece; readonly is: "kind-off"; readonly by: KindOff }
  | { readonly piece: Piece; readonly is: "put-off"; readonly by: SliceOrder };

/** Every piece is in exactly one of the two. */
export interface Ordered {
  readonly next: readonly Placed[];
  readonly off: readonly Off[];
}
/** One agent's. The same pieces, in any order they're given, come out the same. */
export type OrderedBy = (
  pieces: readonly Piece[],
  orders: Orders,
  asked: { readonly agent: Inferred<typeof agentSchema>; readonly rule: Rule },
) => Ordered;

/** A change tried and not made: `--if-first`, `--if-put-off`, `--if-off`. */
export const tryingSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("first"), slice: sliceIdSchema }),
  z.strictObject({ is: z.literal("put-off"), slice: sliceIdSchema }),
  z.strictObject({ is: z.literal("kind-off"), kind: workKindSchema }),
]);
export type Trying = Inferred<typeof tryingSchema>;
/** Whose next piece would be another. An agent whose next stays as it is isn't here. */
export interface NextChanged {
  readonly agent: Inferred<typeof agentSchema>;
  readonly now: Piece | null;
  readonly then: Piece | null;
}
export type WhatIf = (
  pieces: readonly Piece[],
  orders: Orders,
  asked: { readonly trying: Trying; readonly rule: Rule },
) => readonly NextChanged[];

/** The page in words: `other` is the same work by the other rule, and a line says so where another piece would be first. */
export type TasksPrinted = (
  shown: { readonly ordered: Ordered; readonly other: Ordered; readonly rule: Rule },
  asOf: Inferred<typeof timestampSchema>,
) => ShownWords;
