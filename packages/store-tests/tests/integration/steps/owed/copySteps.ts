import { mkdirSync } from "node:fs";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { copyingIn } from "#tests/helpers/owed/keepings.ts";
import { begins, type Told } from "#tests/helpers/owed/scene.ts";
import { onlyOf } from "#tests/helpers/owed/storage.ts";
import { realCalled, type StepWord } from "#tests/helpers/owed/words.ts";
import { oneMore } from "#tests/helpers/owed/running/told.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { configIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** What some stores offer of themselves whole: a copy (slice-062d). */

Given(
  /^a (?<store>\w+) store that another dalbo keeps writing to, two slices at a time$/u,
  async (told: Told, store: StepWord) => {
    const { scene } = told;
    await begins(told, realCalled(store));
    const another = await scene.disk.get().another();
    const going = await another.begins({ does: "write-pairs", of: [] });
    scene.another.set(another);
    scene.going.set(going);
  },
);
When("I copy the store to a new folder", async ({ scene }: Told) => {
  const disk = scene.disk.get();
  const { kind, top } = disk;
  const copy = scene.unmade(kind);
  const to = storeFolderIn(copy.top);
  mkdirSync(to, { recursive: true });
  scene.before.set(scene.going.get().soFar());
  await copyingIn(top, onlyOf(disk)).copiedTo(to);
  await configIn(copy.top, kind);
  scene.other.set(copy);
});
Then("the other dalbo has written again since the copy began", async ({ scene }: Told) => {
  const going = scene.going.get();
  // Its next, where the copy was over before it: it was writing all along, and the copy didn't stop it.
  await going.wrote(oneMore(scene.before.get()));
  expect(going.soFar()).toBeGreaterThan(scene.before.get());
  await scene.another.get().does({ does: "stop", of: [] });
  await going.ended();
});
Then("the copy opens, and has at least one write", async ({ scene }: Told) => {
  const copy = await scene.other.get().opened(...scene.asMe);
  const names = await namesIn(copy);
  scene.names.set(names);
  expect(names.length).toBeGreaterThan(0);
});
Then("it has both slices of each write, or neither", ({ scene }: Told) => {
  const names = scene.names.get();
  const writes = [...new Set(names.map((name) => name.slice(0, -2)))];
  expect(names).toStrictEqual(writes.flatMap((write) => [`${write} a`, `${write} b`]).toSorted());
});
