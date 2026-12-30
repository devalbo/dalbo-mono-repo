import { shownWords } from "dalbo-brands";
import { type NotForThisRun, testRunOf } from "dalbo-vitest-preset";
import { isDoneIn, triesOf } from "#tests/helpers/owed/tries.ts";

/** A row's tries, which its title has after its store: `Scenario Outline: sqlite, tries 2 to 11: …`. The first try's has none, being for every run. */
const TITLED = /: [a-z ]+, tries (?<tries>\d+ to \d+): /u;

/** Which rows of an outline aren't for a run, by the tries in their title (slice-040b, Design 5): asked by the preset at its end, apart from the step that leaves them out. */
export const rowNotForThisRun: NotForThisRun = ({ test }) => {
  const { tries } = TITLED.exec(test)?.groups ?? {};
  return tries === undefined || isDoneIn(triesOf(tries), testRunOf()) ? null : shownWords("tries");
};
