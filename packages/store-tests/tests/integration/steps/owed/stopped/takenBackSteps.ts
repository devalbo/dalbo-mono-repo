import { TEN_SECONDS } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { factFilesOf } from "#tests/helpers/owed/files.ts";
import { factsOf } from "#tests/helpers/owed/running/doing.ts";
import { listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import { ME } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { factsWaiting, jsonRootIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** A write that's finished, and then taken back under the same hold (slice-062d). */

Given(
  'I have written the slice "two" and its state, and still hold the store',
  async ({ scene }: Told) => {
    await scene.letsGo();
    const { top } = scene.disk.get();
    const folder = storeFolderIn(top);
    const facts = factsWaiting(TEN_SECONDS);
    scene.files.set(factFilesOf(top, "jsonl-fs"));
    const isWritten = Promise.withResolvers<null>();
    const takenBack = Promise.withResolvers<null>();
    const holding = facts.holdingLock(folder, async (hold) => {
      await using store = await facts.jsonIn(folder, jsonRootIn(top), hold).opened(ME);
      const { undo } = await store.writeHeld(factsOf(["two"], "states"), hold);
      isWritten.resolve(null);
      await takenBack.promise;
      await undo();
    });
    await Promise.race([isWritten.promise, holding]);
    expect(factFilesOf(top, "jsonl-fs")).not.toStrictEqual(scene.files.get());
    scene.letGo.set(async () => {
      takenBack.resolve(null);
      await holding;
    });
  },
);
When("I take that write back", ({ scene }: Told) => scene.letGo.get()());
Then('the store lists the slice "one" alone, and no state', async ({ scene }: Told) => {
  const mine = await scene.mine();
  const names = await namesIn(mine);
  const states = await listedIn(mine, "sliceStateSet");
  expect(names).toStrictEqual(["one"]);
  expect(states).toStrictEqual([]);
});
Then("each file that holds its facts is as it was before the write", ({ scene }: Told) => {
  expect(factFilesOf(scene.disk.get().top, "jsonl-fs")).toStrictEqual(scene.files.get());
});
