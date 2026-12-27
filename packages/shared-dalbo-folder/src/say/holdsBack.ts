import { type ShownWords, shownWords } from "dalbo-brands";
import type { RunAndSuites, Suite } from "#src/sharedRecord.contract.ts";

/**
 * What a number somebody typed does to the rest as it waits (slice-031h2, Design 2): whoever asks after it waits too. Said where it's
 * more than any other suite there needs, and null where it isn't; slice-031h1's number kept free takes that one's place.
 */
export const holdsBackLine = (
  { package: name, tests, id, typed, least }: Suite,
  running: readonly RunAndSuites[],
): ShownWords | null => {
  const others = running
    .flatMap(({ suites }) => suites.map(({ suite }) => suite))
    .filter((suite) => suite.id !== id);
  if (typed === 0 || others.some((suite) => suite.least >= least)) return null;
  return shownWords(
    `${name}:${tests} was told to have ${least} workers: till they're free it holds back whoever asks after it`,
  );
};
