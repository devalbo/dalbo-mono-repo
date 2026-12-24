import { sentence } from "dalbo-brands";
import { answerFreeTextSchema, becauseFreeTextSchema, unwarrantedIsSchema } from "dalbo-facts";
import { messageRefSchema } from "./entryNames.contract.ts";

/**
 * Goes in `packages/dalbo/src/sliks/entries/`.
 *
 * The answer to a message that asked, by its kind, so whose turn is next is read and never guessed (devalbo, 2026-12-23:
 * "maybe we need to be more explicit with our answers/easier to classify how to handle response"). They stand under
 * `answered` with a finding's: a message has no `#`, so a line is only ever one of the two.
 */

const asked = messageRefSchema;

export const ASK_ANSWERS = {
  /** It's done, or here's what you asked: the text says it. */
  done: sentence("answered: {asked} done", { asked }),
  /** Seen, and not done yet: still theirs. */
  later: sentence("answered: {asked} later: {said…}", { asked, said: answerFreeTextSchema }),
  /** Can't go on till this is known. */
  question: sentence("answered: {asked} question: {said…}", { asked, said: answerFreeTextSchema }),
  /** Won't do it, and why. */
  declined: sentence("answered: {asked} declined: {said…}", { asked, said: answerFreeTextSchema }),
  /** It needn't have asked me, so its sender knows: one of the four words, but `other`, which has the next. */
  unwarranted: sentence("answered: {asked} unwarranted: {reason}", {
    asked,
    reason: unwarrantedIsSchema.exclude(["other"]),
  }),
  unwarrantedOther: sentence("answered: {asked} unwarranted: other: {said…}", {
    asked,
    said: answerFreeTextSchema,
  }),
  /** None of those. `ANSWER_WHY` has to be under it. */
  other: sentence("answered: {asked} other: {said…}", { asked, said: answerFreeTextSchema }),
} as const;

/** Under `other`, and no other: why none of the others fits, in the writer's words, to be sorted later (backlog item 242). */
export const ANSWER_WHY = sentence("none fits because: {why…}", { why: becauseFreeTextSchema });
