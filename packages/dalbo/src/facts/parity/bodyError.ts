import { shownWords, type ShownWords } from "dalbo-brands";
import type { BodyError } from "#src/facts/storeHolding.contract.ts";

/**
 * What `await using` throws when a body fails and then a close does: a `SuppressedError`, the close's
 * error on top and the body's under it (slice-033, Design 6; case 11). A command's refusal is told by
 * the body's, so it's said as it would be had the close worked, and the close's is said after it.
 */

/** Every error in `thrown`, in words, in the order they were thrown: a body's first, then each close's. */
const wordsIn = (thrown: unknown): readonly string[] =>
  thrown instanceof SuppressedError
    ? [...wordsIn(thrown.suppressed), ...wordsIn(thrown.error)]
    : [String(thrown)];

/** The body's error, under any its closes threw; any other as it is. */
export const bodyError: BodyError = (thrown) =>
  thrown instanceof SuppressedError ? bodyError(thrown.suppressed) : thrown;

/** What closes threw after a body gave its result, in words, a line each. */
export const closesSaid = (thrown: unknown): ShownWords => shownWords(wordsIn(thrown).join("\n"));

/** What closes threw after a body threw, in words, a line each; null when none did. */
export const closeErrorOf = (thrown: unknown): ShownWords | null => {
  const [, ...closes] = wordsIn(thrown);
  return closes.length === 0 ? null : shownWords(closes.join("\n"));
};
