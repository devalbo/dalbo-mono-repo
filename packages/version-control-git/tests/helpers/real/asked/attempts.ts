import type { AnswerAt } from "dalbo-version-control";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** A question asked that may be refused, and what came of it (slice-066), read by its `is` (slice-057o). */

export type Came = AnswerAt<StepWord>;

/** An answer in words, whatever it is, so that any two can be held to each other: none is said to be none. */
export const inWords = (answer: Parameters<typeof JSON.stringify>[0]): StepWord =>
  answer === undefined ? "undefined" : JSON.stringify(answer);

export const cameOf = async <Value>(asked: Promise<AnswerAt<Value>>): Promise<Came> => {
  const came = await asked;
  return came.is === "answered" ? { is: "answered", answer: inWords(came.answer) } : came;
};
/** What was asked, how it ended, and git's own words, which begin with how bad it is, or with the command's own name. */
const IN_FULL = /^git .+ failed \(exit \d+\): (?:fatal|error|merge-tree): \S/u;
/** What's wrong with how each failed; none where each says all three. */
export const notInFull = (came: readonly Came[]): readonly StepWord[] =>
  came
    .filter((one) => one.is !== "failed" || !IN_FULL.test(one.said))
    .map((one) => JSON.stringify(one));
/** The commit each was refused by, or what came in its place. */
export const unknownIn = (came: readonly Came[]): readonly StepWord[] =>
  came.map((one) => (one.is === "commit-unknown" ? one.commit : JSON.stringify(one)));
