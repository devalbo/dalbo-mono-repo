import type { Inferred } from "dalbo-brands";
import {
  type Agent,
  agentNameSchema,
  type AskAnswerIs,
  askAnswerIsSchema,
  partSchema,
  type RoleName,
  roleNameSchema,
  type SliceId,
  sliceIdSchema,
  type Timestamp,
  timestampSchema,
  type UnwarrantedIs,
} from "dalbo-facts";
import { z } from "zod";
import { findingRefSchema, messageRefSchema } from "../../sliks/entries/entryNames.contract.ts";
import type { MessageRef } from "../../sliks/entries/entryNames.contract.ts";
import type { Acts, IsPerson } from "./seen.contract.ts";

/**
 * Goes in `packages/dalbo/src/commands/acts/`.
 *
 * Whose turn it is, worked out from what's been done and kept nowhere (devalbo, 2026-12-23: "status should really be able
 * to be inferred by clanker actions/commands"). One answer for `poll`, `sliks owed`, `status` and `dalbo monitor`.
 */

/** Why it's somebody's turn: what they'd do about it. */
export const turnBecauseSchema = z.discriminatedUnion("is", [
  /** Asked, and not answered; or answered `later`; or their `question` is answered, so they can go on. */
  z.strictObject({ is: z.literal("asked") }),
  /** Handed off to them: to read, or to go on from. */
  z.strictObject({
    is: z.literal("handed-to-you"),
    part: partSchema.nullable(),
    /** The role it was for, where that's why it's theirs. */
    asRole: roleNameSchema.nullable(),
  }),
  /**
   * What they asked is answered: theirs to go on with (cl-ops1/361#1). `as` is what came back, one for each who answered,
   * and never `later`.
   */
  z.strictObject({
    is: z.literal("answered"),
    as: z
      .array(
        z.strictObject({
          by: agentNameSchema,
          is: askAnswerIsSchema.exclude(["later"]),
        }),
      )
      .min(1),
  }),
  /**
   * A finding they're to mend, or to answer as its finder: `FindingSeen.turnOf`. `stillReading`: whom else the hand-off it's on is still with,
   * so a builder can wait for the last reader before running the whole check again (cl-rp1/449#4).
   */
  z.strictObject({
    is: z.literal("finding"),
    finding: findingRefSchema,
    stillReading: z.array(agentNameSchema),
  }),
  /** Sent back to them, and every finding settled or set aside, one of them fixed: theirs to hand off again (cl-rp1/451#1). */
  z.strictObject({ is: z.literal("hand-off-again"), part: partSchema.nullable() }),
  /** They signed `once` a finding that was answered another way: `back-to-signer`. */
  z.strictObject({ is: z.literal("sign-again"), part: partSchema.nullable() }),
  /** Everybody a hand-off was for has signed it: whoever it named as next takes it on, or its sender. */
  z.strictObject({ is: z.literal("all-signed"), part: partSchema.nullable() }),
  /** Somebody their hand-off was for declined it, or everybody who has the role did: theirs, to hand to another. */
  z.strictObject({
    is: z.literal("declined"),
    part: partSchema.nullable(),
    by: z.array(agentNameSchema).min(1),
  }),
]);
export type TurnBecause = Inferred<typeof turnBecauseSchema>;

export const turnSchema = z.strictObject({
  of: agentNameSchema,
  /**
   * What made it their turn **this time**: the last sign-off's message, for `all-signed`; the answer to their question; the one that gave
   * a finding back. Where a label did it, which has no message, the message it's on.
   */
  message: messageRefSchema,
  /**
   * When the row that did it was written, a label's too. With the message and why, it's what a turn is known by, so one that ended and
   * comes again isn't taken for the old one (cl-rp1/453#1, 463#2; cl-vk7/398#2). **For `answered`, the newest of what came back,** though
   * the turn is one still: a second answer that comes before the first is dealt with wakes them again (cl-rp1/474#1).
   */
  since: timestampSchema,
  slice: sliceIdSchema.nullable(),
  because: turnBecauseSchema,
});
export type Turn = Inferred<typeof turnSchema>;

/** One answer to a message, an entry's or a label's alike: what `TurnsOf` goes by, and there's no other place it looks. */
export interface SaidToMessage {
  readonly by: Agent;
  /** A label's as its answer: `accepted` is `later`, and `questioned` is `question`. Null: an answer from before slice-035. */
  readonly is: AskAnswerIs | null;
  /** Why, where it's `unwarranted`; else null. */
  readonly unwarrantedIs: UnwarrantedIs | null;
  readonly at: Timestamp;
  /** The message it's in. Null for a label. */
  readonly message: MessageRef | null;
}

/** A message as a turn needs it, under its first name where it went to several. */
export interface MessageSent {
  readonly message: MessageRef;
  readonly from: Agent;
  readonly to: readonly Agent[];
  /** Whom it asks, and nobody else it's sent to: each owes an answer, and what each said is in `said`. */
  readonly owedBy: readonly Agent[];
  readonly at: Timestamp;
  /** The messages it's about, each `--re` and each `answered:`. */
  readonly re: readonly MessageRef[];
  /** Everything said to it, the oldest first, whoever said it (cl-rp1/463#1, cl-rv1/452#1). */
  readonly said: readonly SaidToMessage[];
  /** The slice it's about has ended since it was sent: what it asked is asked no more. */
  readonly sliceEnded: boolean;
  /** One that took its place: it makes nobody's turn any more. */
  readonly superseded: boolean;
}

/**
 * Every turn there is, the oldest first; one agent has one for each message, hand-off or finding. Pure.
 *
 * **A hand-off is somebody's turn** from when it's given, for each it's `for`, never its own sender. It ends for them as
 * they sign it, send it back or decline it, by an answer `declined` or `unwarranted` as much as by a label, and **never by
 * `later`, `done` or `other`** (cl-rp1/449#1, cl-rv1/445#1,
 * cl-vk7/389#2). It ends for everybody as it's taken back, its slice ends, or its part is handed off again at other hashes.
 * **At the same hashes it's the same hand-off,** and adds whom it's for: one part sent to four in four messages is all four's.
 *
 * **For a role** it's the turn of each who has it till one of them takes it up, by signing it, sending it back or accepting
 * it: then it's that one's alone. If they decline after, it's the others' again.
 *
 * **What's sent back is always somebody's,** till it's handed off again at other hashes, taken back, or its slice ends. While
 * a finding of that reader's that blocks is open, it's whose turn that finding is. All settled or set aside, one of them by a fix: the
 * maker's, `hand-off-again`. The same and none by a fix, one placed elsewhere, say: the reader's again, `handed-to-you`, to sign.
 *
 * **`all-signed`:** once each agent it's `for`, and one of each role, has a sign-off of it that `counts`. It's the turn of
 * whoever the hand-off named as `then`, or its sender's. It ends as the part that was signed is next handed off, by anybody, or
 * another part of its slice by whoever's turn it is, or it's taken back or approved, or the slice ends; not by a `checked` or a finding. Never while a finding on it that blocks is open.
 *
 * **What somebody has said is their newest in `said`,** but that an `accepted` label after any other answer of theirs changes nothing.
 *
 * **`asked`** ends by `done`, `declined`, `unwarranted` or `other`, and with its slice. **`unwarranted` gives nobody a turn:** whoever
 * asked is told, and it's left out of "all they asked". But once none of those asked still owes, none has done
 * it and one said `asks-another`, it's a real ask with nobody on it: the asker's turn, `answered` (cl-ops1/372#1, cl-rp1/463#3). **`later` leaves it theirs,** and tells whoever asked.
 * **`question` leaves it till it's answered,** and then it's theirs again.
 * **`answered`** is the turn of whoever asked: at once for a `question`, a `declined` or an `other`, and for `done` when all
 * they asked are. It ends as they do any act on its slice, answer the answer or label it, or its slice ends; for a
 * `question`, by answering it alone, or the one who asked it waits for good. **What a label said is answered by a message to whoever gave it,
 * `--re` the message it's on,** since a label has none of its own (cl-rv1/452#1).
 * **A label says the same with no message:** `declined`, `questioned` and `unwarranted` are those answers, and `accepted` is `later`. One
 * agent gives one of the four to a message, once, as now (`ALREADY_SAID`); a change of mind is a message.
 * **On a hand-off,** `unwarranted` is as `declined`; `questioned` leaves it theirs, and is its sender's turn too, `answered`, till it's answered.
 *
 * **A message with no act and no question is nobody's turn,** nor are `checked` and `tried`.
 */
export type TurnsOf = (
  sent: readonly MessageSent[],
  acts: Acts,
  isPerson: IsPerson,
  whoHas: WhoHas,
) => readonly Turn[];

/**
 * Who has a role now, on a slice or on none: the workspace's map, a slice's own first (backlog item 250). Asked as it's
 * read, so whoever takes the role over takes its turns too. Empty for every role till that map is built.
 */
export type WhoHas = (role: RoleName, slice: SliceId | null) => readonly Agent[];

/**
 * What wakes a clanker that waits: the turns it has now and hadn't when it began, each known by its message, its `since` and why. One made
 * its turn by a message it wasn't sent, as the last sign-off of its hand-off, wakes it too.
 */
export type NewTurns = (
  before: readonly Turn[],
  now: readonly Turn[],
  agent: Agent,
) => readonly Turn[];
