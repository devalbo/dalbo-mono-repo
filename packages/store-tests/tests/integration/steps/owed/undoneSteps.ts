import { TEN_SECONDS } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { factsOf } from "#tests/helpers/owed/running/doing.ts";
import { factFilesOf } from "#tests/helpers/owed/files.ts";
import { holdingIn } from "#tests/helpers/owed/keepings.ts";
import { listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import { ME } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { factsWaiting, jsonRootIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** A write that's undone: one held open while something else fails, and one that's finished and taken back (slice-062d). */

/** What the something else fails with. */
const FAILURE = new Error("the something else failed, in these words");

Given(
  'a write of the slice "two" that I hold open while something else is done',
  async ({ scene }: Told) => {
    const { top, holds } = scene.disk.get();
    const [store] = holds;
    const begun = Promise.withResolvers<null>();
    const somethingElse = Promise.withResolvers<never>();
    const own = await holdingIn(top, store).opened(ME);
    const holding = own
      .writeHeld(factsOf(["two"], "nothing"), () => {
        begun.resolve(null);
        return somethingElse.promise;
      })
      .then(() => null)
      .catch((error: Error) => error);
    await begun.promise;
    scene.letGo.set(async () => {
      somethingElse.reject(FAILURE);
      scene.refused.set(await holding);
      await own[Symbol.asyncDispose]();
    });
  },
);
When("that something else fails", ({ scene }: Told) => scene.letGo.get()());
Then("I'm given its failure, in its own words", ({ scene }: Told) => {
  expect(scene.refused.get()).toBe(FAILURE);
});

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
