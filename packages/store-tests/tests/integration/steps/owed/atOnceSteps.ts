import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { shownWords, type ShownWords } from "dalbo-brands";
import { listedIn, type Met, type Told } from "#tests/helpers/owed/scene.ts";
import { MORE_TRIES } from "#tests/helpers/owed/tries.ts";
import { kindOf, type StepWord } from "#tests/helpers/owed/words.ts";

/** Two other dalbos on one store at one moment (slice-062d): once in a check, and on as many stores more as the run tries. */

const TIMES = 10;
/** How each was, once both had begun. */
const GOING = shownWords("still going");
const ENDED = shownWords("ended before the other began");

/** Two others on a new store, both open and ready. */
const metIn = async ({ scene }: Told, store: StepWord): Promise<Met> => {
  const storage = await scene.made(kindOf(store));
  const both = await Promise.all([storage.another(), storage.another()]);
  return { storage, both };
};

Given(
  /^an empty (?:store made of )?(?<store>[a-z ]+?)(?: store|,) that two other dalbos have open$/u,
  async (told: Told, store: StepWord) => {
    const met: Met[] = [];
    for (const each of Array.from({ length: 1 + MORE_TRIES }, () => store)) {
      const one = await metIn(told, each);
      met.push(one);
    }
    told.scene.met.set(met);
  },
);
When(
  "both, at the same moment, count the slices and write one named by the next number, ten times each",
  async ({ scene }: Told) => {
    const met: ShownWords[] = [];
    for (const { both } of scene.met.get()) {
      const going = await Promise.all(
        both.map((one) => one.begins({ does: "number", of: [String(TIMES)] })),
      );
      // Both have said they've begun: neither may have said it's done.
      met.push(...going.map((one) => (one.isOver() ? ENDED : GOING)));
      await Promise.all(going.map(({ ended }) => ended()));
    }
    scene.asBothBegan.set(met);
  },
);
Then("each had begun before the other ended", ({ scene }: Told) => {
  expect(new Set(scene.asBothBegan.get())).toStrictEqual(new Set([GOING]));
});
Then(
  /^(?:the store|each of its stores) has twenty slices, named "1" to "20", each once$/u,
  async ({ scene }: Told) => {
    const names = Array.from({ length: 2 * TIMES }, (_, at) => String(at + 1));
    for (const { storage } of scene.met.get()) {
      const each = await storage.each();
      for (const store of each) {
        const listed = await listedIn(store, "sliceAdded");
        expect(listed.map(({ sliceName }) => sliceName).toSorted()).toStrictEqual(names.toSorted());
      }
    }
  },
);
