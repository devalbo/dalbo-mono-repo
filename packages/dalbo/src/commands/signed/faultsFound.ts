import { lineBreak, type Message, message } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { HeldStore, OldRow } from "dalbo-facts";
import { z } from "zod";
import { noteFileOf } from "#src/adapters/node/kept/unfinishedNotes.ts";
import { type FaultFound, storesAtFault } from "#src/recording/trouble/problems.ts";
import { storeProblemSchema, type ParityGap, type StoreParityError } from "dalbo-store-interface";

/** What a refusal's fault is about: the rows the stores differ on, in words, and for its report (slice-033d, Design 3). */

/**
 * A row as a refusal names it: its kind, its slice where it has one, and its id's start
 * (slice-003a2a, V22: a row with no slice is named by its kind and id, never `undefined`). An older dalbo's row is named as it was written.
 */
export const rowWords = (
  type: ParityGap["type"],
  fact: ParityGap["fact"] | OldRow["fields"],
  id: ParityGap["id"],
): ShownWords => {
  const ofSlice = OF_A_SLICE.safeParse(fact);
  const short = id.slice(0, 8);
  return shownWords(
    ofSlice.success ? `${type} ${ofSlice.data.sliceId} ${short}` : `${type} ${short}`,
  );
};

/** A row that names a slice. */
const OF_A_SLICE = z.looseObject({ sliceId: z.string() });

/** A gap said as its row (`rowWords`) and where it's missing, or whose each store says it is. */
export const gapWords = ({ type, id, fact, missingFrom, heldAs }: ParityGap): ShownWords =>
  shownWords(
    heldAs === undefined
      ? `${rowWords(type, fact, id)} isn't in ${missingFrom}`
      : `${rowWords(type, fact, id)} is ${heldAs.map(({ store, author }) => `${author ?? "no one"}'s in ${store}`).join(" and ")}`,
  );

/** The notes that couldn't be read, by their files in the store's folder: one of them may say what a gap is of (slice-062g, Design 9). */
export const unreadableSaid = ({ unreadable }: StoreParityError): Message =>
  unreadable.length === 0
    ? []
    : message`${lineBreak()}what was being written can't be read, in the store's folder: ${unreadable.map((name) => noteFileOf(name)).join(", ")}`;

/** The stores a gap is about: where it's missing, or the two that hold it under different authors. */
const oddIn = ({ missingFrom, heldAs }: ParityGap): readonly HeldStore[] =>
  missingFrom === "neither" ? [...(heldAs ?? [])].map(({ store }) => store) : [missingFrom];

/** Which stores, and how many facts: one missing from two is two gaps, and one fact. */
export const differing = ({ gaps, compared }: StoreParityError): FaultFound => {
  const ids = new Set(gaps.map(({ id }) => id));
  return {
    stores: storesAtFault(
      new Set(gaps.flatMap((gap) => oddIn(gap))),
      compared.map(({ shown }) => shown),
    ),
    // It says they differ, so by one at least
    problem: storeProblemSchema.parse({ is: "differ", facts: Math.max(1, ids.size) }),
    where: null,
    writing: null,
  };
};
