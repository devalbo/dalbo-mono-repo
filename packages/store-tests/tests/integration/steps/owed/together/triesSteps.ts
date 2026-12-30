import { testRunOf } from "dalbo-vitest-preset";
import { Given, type QuickPickleWorld } from "quickpickle";
import type { Told } from "#tests/helpers/owed/scene.ts";
import { isDoneIn, triesOf } from "#tests/helpers/owed/tries.ts";
import type { StepWord } from "#tests/helpers/owed/words.ts";

/** What leaves a scenario out, as it's run. */
interface Skips {
  readonly context: Readonly<Pick<QuickPickleWorld["context"], "skip">>;
}

/** Which tries a row has, and the row left out by a run that does fewer (slice-062d). */

Given(
  /^the tries (?<tries>\d+(?: to \d+)?), of 1 in an ordinary check, 11 in a whole one and 31 in a daily$/u,
  ({ scene, context }: Told & Skips, words: StepWord) => {
    const tries = triesOf(words);
    if (!isDoneIn(tries, testRunOf())) context.skip();
    scene.tries.set(tries);
  },
);
