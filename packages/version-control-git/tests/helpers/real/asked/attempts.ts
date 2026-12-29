import { CommitUnknownError, VersionControlFailedError } from "dalbo-version-control";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** A question asked that may be refused, and what came of it (slice-066). */

export type Came =
  | { readonly is: "answered"; readonly answer: StepWord }
  | { readonly is: "failed"; readonly error: Error };

/** An answer in words, whatever it is, so that any two can be held to each other: none is said to be none. */
export const inWords = (answer: Parameters<typeof JSON.stringify>[0]): StepWord =>
  answer === undefined ? "undefined" : JSON.stringify(answer);

export const cameOf = async <T>(asked: Promise<T>): Promise<Came> => {
  try {
    const answer = await asked;
    return { is: "answered", answer: inWords(answer) };
  } catch (error) {
    return error instanceof Error
      ? { is: "failed", error }
      : { is: "answered", answer: `it threw what's no error: ${String(error)}` };
  }
};
/** Each asked, one after another. */
export const cameOfAll = (asked: readonly Promise<unknown>[]): Promise<readonly Came[]> =>
  Promise.all(asked.map((one) => cameOf(one)));

/** What was asked, how it ended, and git's own words, which begin with how bad it is, or with the command's own name. */
const IN_FULL = /^git .+ failed \(exit \d+\): (?:fatal|error|merge-tree): \S/u;
/** What's wrong with how each failed; none where each says all three. */
export const notInFull = (came: readonly Came[]): readonly StepWord[] =>
  came.flatMap((one) => {
    if (one.is === "answered") return [`answered ${one.answer}`];
    const { error } = one;
    return error instanceof VersionControlFailedError && IN_FULL.test(error.message)
      ? []
      : [`${error.name}: ${error.message}`];
  });
/** The commit each was refused by, or what came in its place. */
export const unknownIn = (came: readonly Came[]): readonly StepWord[] =>
  came.map((one) => {
    if (one.is === "answered") return `answered ${one.answer}`;
    const { error } = one;
    return error instanceof CommitUnknownError ? error.commit : `${error.name}: ${error.message}`;
  });
