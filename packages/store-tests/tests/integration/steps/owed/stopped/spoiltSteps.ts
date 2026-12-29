import type { HeldStore } from "dalbo-facts";
import { After, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { filesOf, shutToWriting, spoilt } from "#tests/helpers/owed/files.ts";
import { storeNamedBy } from "#tests/helpers/owed/named.ts";
import { listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import { heldCalled, type StepWord } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";

/** Stores that can't be read, or can't be written, and what I'm told of them (slice-062d). */

/** One of the scenario's store's files made wrong, with nobody having it open, and how they are then. */
const madeWrong = async ({ scene }: Told, store: HeldStore, how: Wrong): Promise<void> => {
  await scene.letsGo();
  const { top } = scene.disk.get();
  if (how === SPOILT) spoilt(top, store);
  else scene.putRight.set(shutToWriting(top, store));
  scene.wrong.set(store);
  scene.files.set(filesOf(top, store));
};
type Wrong = typeof SPOILT | typeof SHUT;
const SPOILT = "hold words that are no store's";
const SHUT = "may be read by me, and not written";

Given(
  /^its files (?<how>hold words that are no store's|may be read by me, and not written)$/u,
  async (told: Told, how: Wrong) => {
    const [only] = told.scene.disk.get().holds;
    if (only !== undefined) await madeWrong(told, only, how);
  },
);
Given(
  /^the files of its (?<store>\w+) store hold words that are no store's$/u,
  (told: Told, store: StepWord) => madeWrong(told, heldCalled(store), SPOILT),
);
When("I list its slices", async ({ scene }: Told) => {
  const listed = await scene
    .mine()
    .then((mine) => listedIn(mine, "sliceAdded"))
    .catch((error: Error) => error);
  scene.refused.set(listed instanceof Error ? listed : null);
});
After(({ scene }: Told) => Promise.resolve(scene.putRight.has()?.()));
Then(
  /^I'm refused, and told that it's the (?<store>\w+) store, and why$/u,
  ({ scene }: Told, store: StepWord) => {
    const refused = scene.refused.has() ?? scene.came.get();
    const said = refused instanceof Error ? refused : new Error("I wasn't refused");
    // The error itself is shown where it names none.
    expect(storeNamedBy(said) ?? said).toBe(heldCalled(store));
    expect(said.message).not.toBe("");
  },
);
Then(/^each of its files is as it was$/u, ({ scene }: Told) => {
  const { top, holds } = scene.disk.get();
  const [only] = holds;
  scene.putRight.has()?.();
  expect(only === undefined ? null : filesOf(top, only)).toStrictEqual(scene.files.get());
});
Then(/^each file of its (?<store>\w+) store is as it was$/u, ({ scene }: Told, store: StepWord) => {
  expect(filesOf(scene.disk.get().top, heldCalled(store))).toStrictEqual(scene.files.get());
});
Then('each of its other stores lists the slice "one" alone', async ({ scene }: Told) => {
  const { holds, alone } = scene.disk.get();
  const others = holds.filter((store) => store !== scene.wrong.get());
  expect(others).toHaveLength(holds.length - 1);
  for (const other of others) {
    const store = await alone(other);
    const names = await namesIn(store);
    expect(names).toStrictEqual(["one"]);
  }
});
