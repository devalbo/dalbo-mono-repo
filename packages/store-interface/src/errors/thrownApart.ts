import { shownWords, type ShownWords } from "dalbo-brands";

/**
 * What `await using` throws when a body fails and then a close does: a `SuppressedError`, the close's
 * error on top and the body's under it (slice-033, Design 6; case 11). A command's refusal is told by
 * the body's, so it's said as it would be had the close worked, and the close's is said after it.
 */

/** A `SuppressedError`, what's in it typed as what was caught, since the library says `any`. */
interface Closed<T> {
  readonly error: T;
  readonly suppressed: T;
}
const isClosed = <T>(thrown: T): thrown is Closed<T> & T => thrown instanceof SuppressedError;

/** What a `catch` was given, told apart. */
export interface ThrownApart<T> {
  /** The body's error, under any its closes threw; what was thrown as it is, where none did. */
  readonly body: T;
  /** What closes threw after a body threw, in words, a line each, if any did. */
  readonly closes: ShownWords | null;
  /** All of it, in words: what closes threw, where the body gave its result. */
  readonly every: ShownWords;
}

/** Every error in `thrown`, in the order they were thrown: a body's first, then each close's. */
const inOrder = <T>(thrown: T): readonly T[] =>
  isClosed(thrown) ? [...inOrder<T>(thrown.suppressed), ...inOrder<T>(thrown.error)] : [thrown];

const bodyOf = <T>(thrown: T): T => (isClosed(thrown) ? bodyOf<T>(thrown.suppressed) : thrown);

export const thrownApart = <T>(thrown: T): ThrownApart<T> => {
  const words = inOrder(thrown).map(String);
  const closes = words.slice(1);
  return {
    body: bodyOf(thrown),
    closes: closes.length === 0 ? null : shownWords(closes.join("\n")),
    every: shownWords(words.join("\n")),
  };
};
