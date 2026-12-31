import { counted, type Inferred, nonEmptyFreeText, type ShownWords } from "dalbo-brands";
import {
  agentSchema,
  type filePathSchema,
  type sliceIdSchema,
  type sliceStateSchema,
  timestampSchema,
} from "dalbo-facts";
import { z } from "zod";
import { slikNamedSchema } from "#src/pages/templates/slikShapes.ts";
import {
  workLineSchema,
  workKindSchema,
  type WorkKind,
  type SliceOrder,
  type KindOff,
  type Only,
  type Subject,
  subjectSchema,
  wholeSliceSchema,
  type Orders,
} from "./orders.contract.ts";

/**
 * slice-071b: `dalbo tasks <agent>`, what a clanker does next, in order, and why each thing is where it is. By cl-albo1, 2026-12-30; its third version 2026-12-31, after six reviews and three days tried on paper.
 * In `packages/dalbo/src/tasks/`. Pure, over the messages' entries, the slices and one file of orders. It writes nothing.
 */

/** What a piece of work comes from: a line of the file, how far a thing has come, or the requests that ask for it. */
export const pieceFromSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("line") }),
  /** The message whose entry it was: the hand-off to be read, the newest that sent it back, or the last signature. Null: it has never been handed off. */
  z.strictObject({ is: z.literal("stage"), message: slikNamedSchema.nullable() }),
  z.strictObject({ is: z.literal("requests") }),
]);

/** One thing for one agent to do. */
export const pieceSchema = z.strictObject({
  agent: agentSchema,
  kind: workKindSchema,
  /** Null where it's about no slice. */
  subject: subjectSchema.nullable(),
  /** Where several messages ask for it, the newest's words. */
  what: nonEmptyFreeText("a piece of work, in a line"),
  waitsFor: workLineSchema.shape.waitsFor,
  from: pieceFromSchema,
  /** Every request not answered that asks for it, the newest first: what to name by `--re` once it's done. */
  askedBy: z.array(slikNamedSchema).readonly(),
  /** The oldest of what it was made from. */
  since: timestampSchema,
});
export type Piece = Inferred<typeof pieceSchema>;

/** An entry that says all of it: `- request, <kind>, <agent>[, <subject>]: <what>`. Null for any other line: nothing is made out from its words. */
export interface EntryTold {
  readonly kind: WorkKind;
  readonly agent: Inferred<typeof agentSchema>;
  /** Null: it's about what its message is about. */
  readonly subject: Subject | null;
  readonly what: Piece["what"];
}
export type EntryRead = (line: ShownWords) => EntryTold | null;

/**
 * The three that say how far a thing has come: `- handed off: <subject> at <full hash>`, `sent back` and `signed off` the same, with whatever comes after.
 * A subject is written `slice-062h`, `slice-062h's design`, or `slice-062h.words`, whose part is `words`.
 */
export const stageSchema = z.enum(["handed-off", "sent-back", "signed-off"]);
export interface StageTold {
  readonly is: Inferred<typeof stageSchema>;
  readonly subject: Subject;
}
/** Null: it isn't one of the three. `not-read`: it begins like one, and isn't in the form, so it's shown and never dropped. */
export type StageRead = (line: ShownWords) => StageTold | "not-read" | null;
/** Every message there is, but one that another has replaced: who has answered it is no matter. Its writer, in `message`, is whose hand-off or answer its entries are. */
export interface MessageHeld {
  readonly message: Inferred<typeof slikNamedSchema>;
  readonly at: Inferred<typeof timestampSchema>;
  readonly entries: readonly ShownWords[];
}

/** A request that isn't answered, as slice-042d has it, with its message's `## Entries`. Once slice-035e is built, what's owed is read from there. */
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
export const endedSchema = counted("requests about slices that have ended", z.int().nonnegative());
/** A request that doesn't say, for every request entry it has, whose it is and of what kind; or has none. It's in no order. One about a slice that ended before it was asked is here, and not counted as ended. */
export interface Untold {
  readonly agent: RequestHeld["agent"];
  readonly message: RequestHeld["message"];
  readonly at: RequestHeld["at"];
}
/** An entry of the three that no work could be made of: not in the form, handed off with nobody said to review it, or signed by somebody who isn't one of its reviewers, which ends what they sent back themselves, and nothing else. */
export interface Unplaced {
  readonly message: MessageHeld["message"];
  readonly line: ShownWords;
  readonly why: "not-read" | "no-crew" | "not-its-reviewer";
}
/** A request not answered, for a review that its own agent has given since, or for a mending that's been handed off since: done. Shown, so that it's closed. */
export interface Overtaken {
  readonly agent: RequestHeld["agent"];
  readonly message: RequestHeld["message"];
  readonly by: { readonly stage: StageTold; readonly message: MessageHeld["message"] };
}
/**
 * **A thing's pieces** go by its last hand-off, and by each reviewer's own last answer since: **one reviewer's answer never stands for another's.**
 * Never handed off: its maker's, `new-work`, or `under-way` once the slice is building.
 * A reviewer who hasn't answered since: theirs, `code-review`, or `design-review` for a design, whatever another has said.
 * Sent back by anyone, and not signed by them since: its maker's as well, `sent-back`, naming the newest.
 * Signed by every reviewer, and sent back by none: `under-way`, the keeper's to join, or **a design's maker's, to bring for approval,** till the keeper takes the crew out.
 * Signed by somebody who isn't its reviewer: it ends what they sent back themselves, and nothing else.
 * With no crew, whoever handed it off is its maker, and one signature is enough.
 * **A told entry** that names the request's agent is a piece, whether or not its slice has ended; one that names another is that agent's.
 * **All of one agent, kind and subject are one piece,** `answer` and `tidying` apart, whichever of the three places they're from, with every request in `askedBy`. So nothing is hidden.
 * **A `design-review` asked of a slice whole is of its design:** it's one piece with the hand-off of `<slice>'s design`, and one answer ends both.
 * **What's been done is no piece:** a request for a review is `overtaken` once the agent it's of has answered since the last hand-off, and by nobody else's answer; one for a mending, once it's handed off again.
 * A slice that has ended has no piece by its crew. A part of it has: `slice-062h.words` was reviewed after slice-062h landed.
 */
export interface Pieces {
  readonly pieces: readonly Piece[];
  /** The newest first. A request is here as well as in `pieces` where some of its request entries are told and some aren't. */
  readonly untold: readonly Untold[];
  readonly unplaced: readonly Unplaced[];
  readonly overtaken: readonly Overtaken[];
  /** Requests with nothing told, asked before the slice they're about landed or was dropped: no work, and counted so that it's seen. */
  readonly ended: Inferred<typeof endedSchema>;
}
export type PiecesOf = (
  held: {
    readonly requests: readonly RequestHeld[];
    readonly messages: readonly MessageHeld[];
    readonly slices: readonly SliceHeld[];
  },
  orders: Orders,
) => Pieces;

/** The rule to start from, and the other: which wins where a kind's place and a slice's disagree. */
export const ruleSchema = z.enum(["kind-wins", "slice-wins"]);
export type Rule = Inferred<typeof ruleSchema>;

/**
 * What put it before the one below it, in the order they're asked. By `kind-wins`: a slice that's first, the kind, the slice's place, the longest waiting, the name; but between two whose slices are both first, the slice's place comes before the kind (devalbo, 2026-12-31T05:47:55.613Z).
 * By `slice-wins`, the slice's place comes before the kind, and the rest is the same. A slice with no line, and work about no slice, come after every slice that has one.
 */
export const decidedBySchema = z.enum([
  "slice-is-first",
  "kind",
  "slice",
  "waited-longer",
  /** By what it says, then its slice, then its message: alike in all else, so that the same work always comes out the same. */
  "name",
  /** There's none below it. */
  "last",
]);
export interface Placed {
  readonly piece: Piece;
  readonly decidedBy: Inferred<typeof decidedBySchema>;
  /** Its slice's line in the file, and so who put it there. Null where it has none. */
  readonly sliceOrder: SliceOrder | null;
}
/** Not to be begun now. Where more than one is true of it, the first here is said. A slice that's first is off by these all the same. */
export type Off =
  | { readonly piece: Piece; readonly is: "waits"; readonly for: NonNullable<Piece["waitsFor"]> }
  | { readonly piece: Piece; readonly is: "not-in-only"; readonly by: Only }
  | { readonly piece: Piece; readonly is: "put-off"; readonly by: SliceOrder }
  | { readonly piece: Piece; readonly is: "kind-off"; readonly by: KindOff };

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
  z.strictObject({ is: z.literal("first"), slice: wholeSliceSchema }),
  z.strictObject({ is: z.literal("put-off"), slice: wholeSliceSchema }),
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

/** Which file of orders the page went by, and the newest `at` in it, said in its heading: an old day by today's file isn't that day's order. */
export interface OrdersFrom {
  readonly file: Inferred<typeof filePathSchema>;
  /** Null: nothing in it has been chosen. */
  readonly changedAt: Inferred<typeof timestampSchema> | null;
}
/** The page in words: `other` is the same work by the other rule, and a line says so where another piece would be first. */
export type TasksPrinted = (
  shown: { readonly ordered: Ordered; readonly other: Ordered; readonly rule: Rule },
  held: Pick<Pieces, "untold" | "unplaced" | "overtaken" | "ended"> & { readonly from: OrdersFrom },
  asOf: Inferred<typeof timestampSchema>,
) => ShownWords;
