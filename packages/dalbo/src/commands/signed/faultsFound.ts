import { type ShownWords, shownWords } from "dalbo-brands";
import { type HeldStore, JSONL_FS, StoreWriteError } from "dalbo-facts";
import { JournalLeftError } from "dalbo-store-json";
import { z } from "zod";
import { intoOf } from "#src/commands/signing.ts";
import type { WriterStores } from "#src/commands/storeAccess.ts";
import type { ParityGap, StoreParityError } from "#src/facts/parity/gaps.ts";
import { type FaultFound, problemIn, storesAtFault } from "#src/recording/trouble/problems.ts";
import { storeProblemSchema } from "#src/recording/trouble/trouble.contract.ts";

/** What a refusal's fault is about: the rows the stores differ on, in words; and which stores, and what was wrong, for its report (slice-033d, Design 3). */

/**
 * A row as a refusal names it: its kind, its slice where it has one, and its id's start
 * (slice-003a2a, V22: a row with no slice is named by its kind and id, never `undefined`).
 */
export const rowWords = (
  type: ParityGap["type"],
  fact: ParityGap["fact"],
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

/** The stores a gap is about: where it's missing, or the two that hold it under different authors. */
const oddIn = ({ missingFrom, heldAs }: ParityGap): readonly HeldStore[] =>
  missingFrom === "neither" ? [...(heldAs ?? [])].map(({ store }) => store) : [missingFrom];

/** Which stores, and how many facts: one missing from two is two gaps, and one fact. */
export const differing = ({ gaps }: StoreParityError, writer: WriterStores): FaultFound => {
  const ids = new Set(gaps.map(({ id }) => id));
  return {
    stores: storesAtFault(new Set(gaps.flatMap((gap) => oddIn(gap))), intoOf(writer)),
    // It says they differ, so by one at least
    problem: storeProblemSchema.parse({ is: "differ", facts: Math.max(1, ids.size) }),
  };
};

/** The store that didn't take it, by what it threw; with none named, the one it was written to. */
const storesRefusing = (error: Error, into: readonly HeldStore[]): readonly HeldStore[] => {
  if (error instanceof StoreWriteError) return [error.store];
  return error instanceof JournalLeftError ? [JSONL_FS] : into;
};
export const refusedFault = (error: Error, into: readonly HeldStore[]): FaultFound => ({
  stores: storesRefusing(error, into),
  problem: problemIn(error),
});
