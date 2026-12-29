import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Told } from "#tests/helpers/owed/scene.ts";
import { factsOf } from "#tests/helpers/owed/running/doing.ts";
import { holdingIn } from "#tests/helpers/owed/keepings.ts";
import { onlyOf } from "#tests/helpers/owed/storage.ts";
import { ME } from "#tests/helpers/owed/words.ts";

/** A write held open while something else is done, and undone since that fails (slice-062d). */

/** What the something else fails with. */
const FAILURE = new Error("the something else failed, in these words");

Given(
  'a write of the slice "two" that I hold open while something else is done',
  async ({ scene }: Told) => {
    const disk = scene.disk.get();
    const begun = Promise.withResolvers<null>();
    const somethingElse = Promise.withResolvers<never>();
    const own = await holdingIn(disk.top, onlyOf(disk)).opened(ME);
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
      const failed = await holding;
      scene.refused.set(failed);
      await own[Symbol.asyncDispose]();
    });
  },
);
When("that something else fails", ({ scene }: Told) => scene.letGo.get()());
Then("I'm given its failure, in its own words", ({ scene }: Told) => {
  expect(scene.refused.get()).toBe(FAILURE);
});
