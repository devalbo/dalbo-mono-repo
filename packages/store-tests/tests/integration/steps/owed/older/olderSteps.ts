import { factOf, fullRawOf, idOf } from "dalbo-facts/shared-test";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { written } from "#tests/helpers/owed/running/doing.ts";
import { broughtUp, olderLeft, rowsIn } from "#tests/helpers/owed/older/older.ts";
import { ONE_OLD, TWO_SLICES } from "#tests/helpers/owed/older/rows.ts";
import { listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import { onlyOf } from "#tests/helpers/owed/storage.ts";
import { heldCalled, ME, realCalled, type StepWord } from "#tests/helpers/owed/words.ts";

/** An older dalbo's store: brought up, and read as it was written (slice-062d). */

Given(
  /^a (?<store>\w+) store as an older dalbo left it, with the slice "one" signed cl-vk7 and the slice "two" signed cl-rv1$/u,
  async ({ scene }: Told, store: StepWord) => {
    const disk = scene.unmade(realCalled(store));
    await olderLeft(disk.top, heldCalled(store), "two-slices");
    scene.disk.set(disk);
    scene.storage.set(disk);
  },
);
When("I bring the store up to this dalbo", async ({ scene }: Told) => {
  const disk = scene.disk.get();
  await broughtUp(disk.top, onlyOf(disk));
});
Then(
  'it lists the slices "one" and "two", each once, with the ids, authors and times they had',
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const listed = await listedIn(mine, "sliceAdded");
    const had = TWO_SLICES.map(({ id, author, fact: { type: _type, ...fields } }) => ({
      ...fields,
      id,
      author,
    }));
    expect(listed).toHaveLength(had.length);
    expect(new Map(listed.map((row) => [row.id, row]))).toStrictEqual(
      new Map(had.map((row) => [row.id, row])),
    );
  },
);
Then(
  "I can write a fact of a kind that the older dalbo hadn't, and see it listed",
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const relates = factOf("slikRelatesTo", fullRawOf("slikRelatesTo"));
    await written(mine, [relates]);
    const listed = await listedIn(mine, "slikRelatesTo");
    expect(listed.map(({ id }) => id)).toStrictEqual([idOf(relates, ME)]);
  },
);

Given(
  /^a (?<store>\w+) store as an older dalbo left it, with a fact that has a field this dalbo no longer has$/u,
  async ({ scene }: Told, store: StepWord) => {
    const disk = scene.unmade(realCalled(store));
    await olderLeft(disk.top, heldCalled(store), "one-old");
    scene.disk.set(disk);
  },
);
When("I ask for its rows as they were written", async ({ scene }: Told) => {
  const disk = scene.disk.get();
  const first = await rowsIn(disk.top, onlyOf(disk));
  const second = await rowsIn(disk.top, onlyOf(disk));
  scene.asWritten.set({ first, second });
});
Then("that fact is given once, every field as it was written, that one too", ({ scene }: Told) => {
  const { type, ...fields } = ONE_OLD.fact;
  const given = scene.asWritten.get().first.map(({ at: _at, ...row }) => row);
  expect(given).toStrictEqual([{ type, id: ONE_OLD.id, author: ME, fields }]);
});
Then("asked again, the store gives the very same rows", ({ scene }: Told) => {
  const { first, second } = scene.asWritten.get();
  expect(second).toStrictEqual(first);
});
