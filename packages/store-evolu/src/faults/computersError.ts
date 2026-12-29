import { shownWordsSchema } from "dalbo-brands";
import { z } from "zod";

/** An error of the computer's own, as a disk that's full or a file that may not be read (slice-033d2, Design 8). */

/** Known by its code and the call it's of, and not by a path: a full disk's has none. */
const computersSchema = z.looseObject({ code: shownWordsSchema, syscall: shownWordsSchema });

/** What an error was made from: its cause, and a body's error under a close that failed after it. */
const under = (thrown: Error): readonly Error[] =>
  [thrown.cause, thrown instanceof SuppressedError ? thrown.suppressed : null].filter(
    (each) => each instanceof Error,
  );

/** The computer's error in what was thrown: itself, or the first of those under it; null where there's none. */
export const computersErrorIn = (thrown: Error): Error | null =>
  computersSchema.safeParse(thrown).success
    ? thrown
    : (under(thrown)
        .map((each) => computersErrorIn(each))
        .find((each) => each !== null) ?? null);
