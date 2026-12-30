import { testRunOf } from "dalbo-vitest-preset";
import { type Counts, countOf } from "#tests/helpers/readThenWrite/told.ts";
import type { StepWord } from "./words.ts";

/**
 * How often what meets by chance is tried (slice-062d, Design 8): on a store of its own each time, more of them the more a run is to find.
 * A row of an outline has a few of the tries, so that no one test has them all in its one limit; a run leaves out the rows past its own.
 */

/** A try, the first being 1. */
export type Try = Counts;
type Run = ReturnType<typeof testRunOf>;

/** The number that's written. */
const numbered = (words: StepWord): Try =>
  countOf(Array.from({ length: Number(words) }, () => null));

const IN_A_RUN: Readonly<Record<Run, Try>> = {
  quick: numbered("1"),
  check: numbered("1"),
  whole: numbered("11"),
  daily: numbered("31"),
};
export const triesIn = (run: Run): Try => IN_A_RUN[run];
/** How many the run that's going does. */
export const triesNow = (): Try => triesIn(testRunOf());

const WORDS = /^(?<first>\d+)(?: to (?<last>\d+))?$/u;
/** Those a row names: `1`, or `2 to 6`. */
export const triesOf = (words: StepWord): readonly Try[] => {
  const { first = "", last = first } = WORDS.exec(words)?.groups ?? {};
  const tries = Array.from({ length: numbered(last) }, (_, at) => numbered(String(at + 1)));
  const named = tries.filter((one) => one >= numbered(first));
  if (numbered(first) < 1 || named.length === 0) throw new Error(`${words} names no tries`);
  return named;
};

/** Whether a run does these: all of them or none, since a row it had to cut short would say that it did more than it does. */
export const isDoneIn = (tries: readonly Try[], run: Run): boolean => {
  const done = tries.filter((one) => one <= triesIn(run));
  if (done.length > 0 && done.length < tries.length)
    throw new Error(`a ${run} run does ${String(triesIn(run))} tries, which ends inside a row's`);
  return done.length > 0;
};

/** Each of `items` done once the one before it is over; what came of each, in order. */
export const inTurn = async <I, T>(
  items: readonly I[],
  does: (item: I) => Promise<T>,
): Promise<readonly T[]> => {
  const came = new Set<{ readonly it: T }>();
  for (const item of items) {
    const it = await does(item);
    came.add({ it });
  }
  return [...came].map(({ it }) => it);
};
