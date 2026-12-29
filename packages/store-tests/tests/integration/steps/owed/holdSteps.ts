import { lockWaitMsSchema, StoreLocked } from "dalbo-facts";
import { waitOf } from "dalbo-facts/shared-test";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Another } from "#tests/helpers/owed/running/another.ts";
import type { Told } from "#tests/helpers/owed/scene.ts";
import { heldCalled, type StepWord } from "#tests/helpers/owed/words.ts";

/** Another dalbo that has the store, and what I'm told when it won't let go (slice-062d). */

const HALF_A_SECOND = lockWaitMsSchema.parse(500);
/** A timer of Node's may be this much early. */
const EARLY = 1;

const holds = async ({ scene }: Told, another: Another): Promise<void> => {
  scene.another.set(another);
  const going = await another.begins({ does: "hold", of: [] });
  scene.going.set(going);
  await going.holding();
};

Given("another dalbo that holds the store and won't let go", async (told: Told) => {
  const another = await told.scene.storage.get().another();
  await holds(told, another);
});
Given(
  /^another dalbo that holds its (?<store>\w+) store alone, and won't let go$/u,
  async (told: Told, store: StepWord) => {
    const another = await told.scene.disk.get().anotherOn(heldCalled(store));
    await holds(told, another);
  },
);
Given("I wait half a second for a store, and no longer", async ({ scene }: Told) => {
  await scene.letsGo();
  await scene.opensAgain(waitOf(HALF_A_SECOND));
});
Then(
  "once the half second is up, and not before, I'm told that another dalbo has the store",
  ({ scene }: Told) => {
    expect(scene.came.get()).toBeInstanceOf(StoreLocked);
    expect(scene.came.get()).toMatchObject({ waitMs: HALF_A_SECOND });
    expect(scene.took.get()).toBeGreaterThanOrEqual(HALF_A_SECOND - EARLY);
    expect(scene.going.get().isOver()).toBe(false);
  },
);
