import { chmodSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { factsOf, written } from "#tests/helpers/owed/running/doing.ts";
import { begins, type Told } from "#tests/helpers/owed/scene.ts";
import { quoted, realCalled, type StepWord } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { jsonRootIn } from "#tests/helpers/realStores.ts";

/** The pages a store keeps beside its facts (slice-062d). */

/** One slice written, by a command of its own; what was said meanwhile kept. */
const writes = async ({ scene }: Told, slice: StepWord): Promise<void> => {
  const disk = scene.disk.get();
  const before = disk.said().length;
  const store = await disk.opened(...scene.asMe);
  await written(store, factsOf([slice], "nothing"));
  await store[Symbol.asyncDispose]();
  scene.said.set(disk.said().slice(before));
};
/** The slices `slices.md` lists, by the names in its lines. */
const listedOn = ({ scene }: Told): readonly StepWord[] => {
  const root = jsonRootIn(scene.disk.get().top);
  const page = readFileSync(join(root, "slices.md"), "utf8");
  return ["one", "two", "three"].filter((name) => new RegExp(`\\b${name}\\b`, "u").test(page));
};

Given(
  /^a (?<store>\w+) store with the slice "one", and its page "slices\.md"$/u,
  async (told: Told, store: StepWord) => {
    await begins(told, realCalled(store));
    await writes(told, "one");
    expect(listedOn(told)).toStrictEqual(["one"]);
  },
);
When('I write the slice "three", now that "slices.md" can be written', async (told: Told) => {
  chmodSync(jsonRootIn(told.scene.disk.get().top), 0o755);
  await writes(told, "three");
});
Given(
  'I have written the slice "two" while "slices.md" couldn\'t be written',
  async (told: Told) => {
    const root = jsonRootIn(told.scene.disk.get().top);
    // Nothing new can be put beside it, which is how a page is written; the logs' folder is as it was.
    chmodSync(root, 0o555);
    told.scene.putRight.set(() => {
      chmodSync(root, 0o755);
    });
    await writes(told, "two");
  },
);
Given(
  'I was told that "slices.md" is behind, and the store lists the slices "one" and "two"',
  async (told: Told) => {
    const mine = await told.scene.mine();
    const names = await namesIn(mine);
    const said = told.scene.said.get().join("\n");
    expect(said).toContain("slices.md");
    expect(said).toContain("wasn't written");
    expect(listedOn(told)).toStrictEqual(["one"]);
    expect(names).toStrictEqual(["one", "two"]);
  },
);
Then(/^"slices\.md" lists the slices (?<slices>.+)$/u, (told: Told, slices: StepWord) => {
  expect(listedOn(told)).toStrictEqual(quoted(slices));
});
Then("nothing is said of a page left behind", ({ scene }: Told) => {
  expect(scene.said.get()).toStrictEqual([]);
});
