import { setImmediate } from "node:timers/promises";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { begins, type Reading, type Told } from "#tests/helpers/owed/scene.ts";
import { ONE } from "#tests/helpers/readThenWrite/told.ts";
import { kindOf, type StepWord } from "#tests/helpers/owed/words.ts";

/** What I read while another dalbo writes (slice-062d). */

/** How many more it's to write as I read. */
const WHILE_READING = 20;

Given(
  /^a (?:store made of )?(?<store>[a-z ]+?)(?: store|,) in which another dalbo keeps writing a slice and its state together$/u,
  async (told: Told, store: StepWord) => {
    await begins(told, kindOf(store));
    const { scene } = told;
    const another = await scene.storage.get().another();
    const going = await another.begins({ does: "write-on", of: [] });
    scene.another.set(another);
    scene.going.set(going);
  },
);
Given("it has written at least once", async ({ scene }: Told) => {
  await scene.going.get().wrote(ONE);
});
When(
  "I read the slices and the states together, again and again, till it has written 20 times more",
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const going = scene.going.get();
    const enough = going.soFar() + WHILE_READING;
    const readings = new Set<Reading>();
    while (going.soFar() < enough) {
      const { rows } = await mine.readOnly({
        begins: "now",
        first: () => Promise.resolve(null),
        kinds: ["sliceAdded", "sliceStateSet"],
      });
      readings.add({
        slices: rows.list("sliceAdded").map(({ sliceName }) => sliceName),
        states: rows.list("sliceStateSet").map(({ note }) => note),
      });
      // A word from the other has its turn.
      await setImmediate();
    }
    scene.readings.set([...readings]);
    await scene.another.get().does({ does: "stop", of: [] });
    await going.ended();
  },
);
Then("in each reading every slice has its state, and every state its slice", ({ scene }: Told) => {
  for (const { slices, states } of scene.readings.get()) {
    expect(new Set(states)).toStrictEqual(new Set(slices));
  }
});
Then("one reading at least found more slices than the one before it", ({ scene }: Told) => {
  const found = scene.readings.get().map(({ slices }) => slices.length);
  expect(
    found.some((many, at) => many > (found[at - 1] ?? many)),
    found.join(" "),
  ).toBe(true);
});
Then("I'm never told that its stores differ", ({ scene }: Told) => {
  // Each reading would have thrown, and the step before this with it.
  expect(scene.readings.get().length).toBeGreaterThan(0);
});
