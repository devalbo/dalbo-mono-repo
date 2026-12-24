import { type Inferred, sentence, wordOf } from "dalbo-brands";
import { z } from "zod";
import {
  backlogItemSchema,
  becauseFreeTextSchema,
  blobSchema,
  cameBackSchema,
  commandFreeTextSchema,
  commitSchema,
  readInSubjectFreeTextSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { findingRefSchema, messageRefSchema } from "./entryNames.contract.ts";

/**
 * Goes in `packages/dalbo/src/sliks/entries/`.
 *
 * The forms entries were written in by hand, 2026-12-22 till slice-035 (cl-rp1/294#8). An old line is tried by
 * `ENTRY_HEADS` first, then by these in the order given: the first that reads it is what it was. One that none reads is
 * listed, and left out. A line under a head is read by `ENTRY_LINES` as it is.
 */

const finding = findingRefSchema;
const words = becauseFreeTextSchema;

/** An old answer, and the state it gives. */
export const OLD_ANSWERS = {
  /** `fixed`, what follows the hash its `answeredBecause`. */
  fixedAndMore: {
    said: sentence("answered: {finding} fixed at {commit}, {words…}", {
      finding,
      commit: commitSchema,
      words,
    }),
    gives: "fixed",
  },
  /** `fixed at blob …, not committed yet`: `fixed`, by its blob. */
  fixedTextAndMore: {
    said: sentence("answered: {finding} fixed at blob {blob}, {words…}", {
      finding,
      blob: blobSchema,
      words,
    }),
    gives: "fixed",
  },
  /** `placed` on the item, with no reason: none was asked for. */
  carried: {
    said: sentence("answered: {finding} is carried: backlog item {item}", {
      finding,
      item: wordOf(backlogItemSchema),
    }),
    gives: "placed",
  },
  /** `is agreed: …`, `is done: …`, `written into …`, `taken`: in words, and settled. */
  inWords: {
    said: sentence("answered: {finding} {words…}", { finding, words }),
    gives: "said",
  },
} as const;

/** An old check. On a half's own branch it's `tried`, else `checked`, with no `whyRan`. With no hash, it's left out. */
export const OLD_CHECKS = {
  one: sentence("checked: `{command…}` {cameBack} at {commit}", {
    command: commandFreeTextSchema,
    cameBack: cameBackSchema,
    commit: commitSchema,
  }),
  /** `rest`: `with main at <hash>, load 5.1`; each kept where it's there, and `not kept` where it isn't. */
  oneAndMore: sentence("checked: `{command…}` {cameBack} at {commit}, {rest…}", {
    command: commandFreeTextSchema,
    cameBack: cameBackSchema,
    commit: commitSchema,
    rest: words,
  }),
} as const;

/** `handed off`, `sent back`, `found myself`, `signed off`: what follows the head, whole. */
export const OLD_HEADS = {
  "handed off": sentence("handed off: {words…}", { words: readInSubjectFreeTextSchema }),
  "sent back": sentence("sent back: {words…}", { words: readInSubjectFreeTextSchema }),
  "found myself": sentence("found myself: {words…}", { words: readInSubjectFreeTextSchema }),
  "signed off": sentence("signed off: {words…}", { words: readInSubjectFreeTextSchema }),
  /** The head alone, its findings under it: what they're on is `not said`. */
  bare: sentence("found myself:", {}),
} as const;
/**
 * What those words hold as they're written, and nothing worked out: the slice they begin with; the first full hash
 * after `at`, and after `blob`; the message after `handed off in`. Its part and its file aren't guessed.
 */
export const oldSubjectSchema = z.strictObject({
  words: readInSubjectFreeTextSchema,
  slice: sliceIdSchema.nullable(),
  commit: commitSchema.nullable(),
  blob: blobSchema.nullable(),
  handedOffIn: messageRefSchema.nullable(),
});
export type OldSubject = (
  words: Inferred<typeof readInSubjectFreeTextSchema>,
) => Inferred<typeof oldSubjectSchema>;
