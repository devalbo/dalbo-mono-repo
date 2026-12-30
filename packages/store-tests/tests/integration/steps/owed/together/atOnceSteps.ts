import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { shownWords } from "dalbo-brands";
import { listedIn, type Met, type Told } from "#tests/helpers/owed/scene.ts";
import { inTurn } from "#tests/helpers/owed/tries.ts";
import { kindOf, type StepWord } from "#tests/helpers/owed/words.ts";

/** Two other dalbos on one store at one moment (slice-062d): on a new store for each try. */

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
  /^for each, an empty (?:store made of )?(?<store>[a-z ]+?)(?: store|,) that two other dalbos have open$/u,
  async (told: Told, store: StepWord) => {
    const met = await inTurn(told.scene.tries.get(), () => metIn(told, store));
    told.scene.met.set(met);
  },
);
When(
  "on each, both at the same moment count the slices and write one named by the next number, ten times",
  async ({ scene }: Told) => {
    const met = await inTurn(scene.met.get(), async ({ both }) => {
      const going = await Promise.all(
        both.map((one) => one.begins({ does: "number", of: [String(TIMES)] })),
      );
      // Both have said they've begun: neither may have said it's done.
      const asBegan = going.map((one) => (one.isOver() ? ENDED : GOING));
      await Promise.all(going.map(({ ended }) => ended()));
      return asBegan;
    });
    scene.asBothBegan.set(met.flat());
  },
);
Then("each had begun before the other ended", ({ scene }: Told) => {
  expect(new Set(scene.asBothBegan.get())).toStrictEqual(new Set([GOING]));
});
Then(
  /^each time, (?:the store|each of its stores) has twenty slices, named "1" to "20", each once$/u,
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
