import { durationMsSchema, timestampSchema } from "dalbo-facts";
import type { Agent, DalboFacts, FactId, KeptOf } from "dalbo-facts";
import { brokenBy, idOf, sliceAddedFact, v1IdOf } from "dalbo-facts/shared-test";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { factsOf, type SomeFacts, written } from "#tests/helpers/owed/running/doing.ts";
import { listedIn, type Table, type Told } from "#tests/helpers/owed/scene.ts";
import { ANOTHER, ME, quoted, sliceCalled, type StepWord } from "#tests/helpers/owed/words.ts";

/** What I write and give the store to keep, and what I'm told of it (slice-062d). */

/** What came of a write kept for the steps that ask: what it wrote, or why it was refused. */
const tried = async ({ scene }: Told, facts: SomeFacts): Promise<void> => {
  const before = scene.disk.has()?.said().length;
  const began = performance.now();
  const came = await scene
    .mine()
    .then((mine) => written(mine, facts))
    .catch((error: Error) => error);
  const lasted = performance.now() - began;
  scene.took.set(durationMsSchema.parse(Math.ceil(lasted)));
  scene.said.set(scene.disk.has()?.said().slice(before) ?? []);
  scene.came.set(came);
};

When(/^I write (?<slices>the slice "two")$/u, (told: Told, slices: StepWord) =>
  tried(told, factsOf(quoted(slices), "nothing")),
);
When(
  'I write the slice "two" together with the very same slice "one", its time the same',
  (told: Told) => tried(told, factsOf(["two", "one"], "nothing")),
);
When('I write the slice "two" together with a slice whose name is empty', (told: Told) =>
  tried(told, [sliceCalled("two"), brokenBy(sliceCalled("three"), { sliceName: "" })]),
);
When('I write the slice "one" too, every field the same, its time among them', (told: Told) =>
  tried(told, factsOf(["one"], "nothing")),
);
When("I write this slice, signed cl-vk7:", (told: Told, table: Table) => {
  const [{ parentSliceId = "", ...fields } = {}] = table.hashes();
  return tried(told, [
    sliceAddedFact({
      ...fields,
      parentSliceId: parentSliceId === "" ? null : parentSliceId,
    }),
  ]);
});

/** A slice of another store's, as it's brought. */
const ofAnother = (name: StepWord, author: Agent): KeptOf<DalboFacts> => {
  const fact = sliceCalled(name);
  return { id: idOf(fact, author), author, fact };
};
/** From another store, on the day it says, its id as slice-003a1's dalbo gave them. */
const BROUGHT = {
  ...sliceCalled("two"),
  atTime: timestampSchema.parse("2026-01-02T09:00:00.000Z"),
};
const ITS_ID: FactId = v1IdOf(BROUGHT);
Given(
  'another store\'s slice "two", signed cl-vk7 on 2026-01-02, with an id that an older dalbo gave it',
  () => {
    expect(ITS_ID).not.toBe(idOf(BROUGHT, ME));
  },
);
When(
  'I give the store both to keep, the slice "one" and the slice "two"',
  async ({ scene }: Told) => {
    const one = sliceCalled("one");
    const mine = await scene.mine();
    const came = await mine.keep([
      { id: idOf(one, ME), author: ME, fact: one },
      { id: ITS_ID, author: ME, fact: BROUGHT },
    ]);
    scene.came.set(came);
  },
);

Then("I'm told that one fact was written, and one was there already", ({ scene }: Told) => {
  expect(scene.came.get()).toMatchObject({ written: 1, skipped: 1 });
});
Then("the write is refused", ({ scene }: Told) => {
  expect(scene.came.get()).toBeInstanceOf(Error);
});
Then(
  /^(?:in each, )?the slice "two" has the id, the author and the time it came with$/u,
  async ({ scene }: Told) => {
    const { type: _type, ...fields } = BROUGHT;
    const each = await scene.storage.get().each();
    for (const store of each) {
      const listed = await listedIn(store, "sliceAdded");
      expect(listed).toContainEqual({ ...fields, id: ITS_ID, author: ME });
    }
  },
);

Given(
  'another store\'s slice "two", signed cl-vk7, and its slice "three", signed cl-rv1',
  ({ scene }: Told) => {
    scene.brought.set([ofAnother("two", ME), ofAnother("three", ANOTHER)]);
  },
);
When(
  'I give the store both to keep, the slice "two" and the slice "three"',
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const came = await mine.keep(scene.brought.get()).catch((error: Error) => error);
    scene.came.set(came);
  },
);
Then("I'm refused, since evolu keeps no other author's fact", ({ scene }: Told) => {
  expect(scene.came.get()).toMatchObject({ store: "evolu" });
  expect(scene.came.get()).toHaveProperty("message", expect.stringContaining(ANOTHER));
});
