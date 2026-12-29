import { Given } from "quickpickle";
import { expect } from "vitest";
import type { Another } from "#tests/helpers/owed/running/another.ts";
import { factsOf, written } from "#tests/helpers/owed/running/doing.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { begins, listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import { kindOf, quoted, type StepWord } from "#tests/helpers/owed/words.ts";

/** How a scenario's store is set up (slice-062d). */

/** Another dalbo on the scenario's store, open and ready. */
const theOther = async ({ scene }: Told): Promise<Another> => {
  const another = await scene.storage.get().another();
  scene.another.set(another);
  return another;
};
const theOtherWrites = async (told: Told, of: readonly StepWord[]): Promise<void> => {
  const another = await theOther(told);
  await another.does({ does: "write", of });
};

Given(
  /^an empty (?!.* that )(?:store made of )?(?<store>[a-z ]+?)(?: store)?$/u,
  async (told: Told, store: StepWord) => {
    await begins(told, kindOf(store));
  },
);
Given(
  /^a (?:store made of )?(?<store>[a-z ]+?)(?: store|,) with (?<slices>the slice "one")$/u,
  async (told: Told, store: StepWord, slices: StepWord) => {
    await begins(told, kindOf(store));
    const mine = await told.scene.mine();
    await written(mine, factsOf(quoted(slices), "nothing"));
  },
);
Given(
  /^a (?:store made of )?(?<store>[a-z ]+?)(?: store|,) in which another dalbo has written the slice "one"$/u,
  async (told: Told, store: StepWord) => {
    await begins(told, kindOf(store));
    await theOtherWrites(told, ["one"]);
  },
);
Given(
  /^a (?<store>[a-z]+) store in which I have written the slice "one" and its state$/u,
  async (told: Told, store: StepWord) => {
    await begins(told, kindOf(store));
    const mine = await told.scene.mine();
    await written(mine, factsOf(["one"], "states"));
  },
);
Given('another dalbo has written the slice "two"', async (told: Told) => {
  await theOtherWrites(told, ["two"]);
});
Given(
  'another dalbo has written the slice "one" and its state there, and has ended',
  async (told: Told) => {
    const another = await theOther(told);
    await another.does({ does: "write-with-states", of: ["one"] });
    await another[Symbol.asyncDispose]();
  },
);
Given(
  /^a (?:store made of )?(?<store>[a-z ]+?)(?: store|,) with the slice "one", that another dalbo and I have open$/u,
  async (told: Told, store: StepWord) => {
    await begins(told, kindOf(store));
    const mine = await told.scene.mine();
    await written(mine, factsOf(["one"], "nothing"));
    await theOther(told);
  },
);
Given(
  'I have listed its slices and their states, and found the slice "one" alone',
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const names = await namesIn(mine);
    const states = await listedIn(mine, "sliceStateSet");
    expect(names).toStrictEqual(["one"]);
    expect(states).toStrictEqual([]);
  },
);
/** A log that I haven't read, and more of one that I have. */
Given(
  'the other has since written the slice "two", and the state of "one"',
  async ({ scene }: Told) => {
    const another = scene.another.get();
    await another.does({ does: "write", of: ["two"] });
    await another.does({ does: "write-states", of: ["one"] });
  },
);
