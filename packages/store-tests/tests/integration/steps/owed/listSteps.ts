import { FACT_TYPES, TEN_SECONDS } from "dalbo-facts";
import type { DalboFacts, FactOf } from "dalbo-facts";
import { idOf } from "dalbo-facts/shared-test";
import { Then, When } from "quickpickle";
import { expect } from "vitest";
import { factsOf, written } from "#tests/helpers/owed/running/doing.ts";
import { namesIn, type Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import { listedIn, type Table, type Told } from "#tests/helpers/owed/scene.ts";
import {
  ANOTHER,
  ME,
  quoted,
  sliceCalled,
  stateOf,
  type StepWord,
} from "#tests/helpers/owed/words.ts";

/** What the store lists, and each of its stores opened by itself (slice-062d). */

/** A fact as a store lists it, another dalbo's. */
const rowOf = ({ type: _type, ...fields }: FactOf<DalboFacts>) => ({
  ...fields,
  id: idOf({ type: _type, ...fields }, ANOTHER),
  author: ANOTHER,
});

/** What another dalbo that's doing something is told, once a step says it lets go. */
const letsGo = async ({ scene }: Told): Promise<void> => {
  const another = scene.another.get();
  await another.does({ does: "stop", of: [] });
  await scene.going.get().ended();
};
Then(
  /^once it lets go, (?<who>the store|each of its stores) lists (?<slices>the slice "one") alone$/u,
  async (told: Told, who: Who, slices: StepWord) => {
    await letsGo(told);
    const stores = await asked(told, who);
    for (const store of stores) {
      const names = await namesIn(store);
      expect(names).toStrictEqual(quoted(slices));
    }
  },
);
Then(
  /^I can write (?<slices>the slice "\w+"), and see it listed$/u,
  async ({ scene }: Told, slices: StepWord) => {
    const mine = await scene.mine();
    await written(mine, factsOf(quoted(slices), "nothing"));
    const names = await namesIn(mine);
    expect(names).toStrictEqual(expect.arrayContaining([...quoted(slices)]));
  },
);

type Who = "the store" | "each of its stores";
const asked = async ({ scene }: Told, who: Who): Promise<readonly Opened[]> => {
  if (who === "the store") {
    const mine = await scene.mine();
    return [mine];
  }
  const each = await scene.storage.get().each();
  return each;
};

Then(
  /^(?<who>the store|each of its stores) lists (?<slices>the slices? .+?)(?:, each once| alone)$/u,
  async (told: Told, who: Who, slices: StepWord) => {
    const stores = await asked(told, who);
    for (const store of stores) {
      const names = await namesIn(store);
      expect(names).toStrictEqual(quoted(slices).toSorted());
    }
  },
);
Then(
  /^(?<who>the store|each of its stores) lists it with the id "(?<id>.+)"$/u,
  async (told: Told, who: Who, id: StepWord) => {
    const stores = await asked(told, who);
    for (const store of stores) {
      const listed = await listedIn(store, "sliceAdded");
      expect(listed.map((row) => row.id)).toStrictEqual([id]);
    }
  },
);
Then(
  'the store lists the slice "one" twice: once signed cl-vk7, and once signed cl-rv1',
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const listed = await listedIn(mine, "sliceAdded");
    scene.listed.set(listed);
    expect(listed.map(({ sliceName }) => sliceName)).toStrictEqual(["one", "one"]);
    expect(new Set(listed.map(({ author }) => author))).toStrictEqual(new Set([ANOTHER, ME]));
  },
);
Then("the two have different ids", ({ scene }: Told) => {
  expect(new Set(scene.listed.get().map(({ id }) => id)).size).toBe(2);
});

When("every fact the store holds is asked for, on nobody's behalf", async ({ scene }: Told) => {
  const store = await scene.storage.get().everyRow();
  const slices = await store.list("sliceAdded");
  const states = await store.list("sliceStateSet");
  const others = await Promise.all(
    FACT_TYPES.filter((kind) => kind !== "sliceAdded" && kind !== "sliceStateSet").map((kind) =>
      store.list(kind),
    ),
  );
  scene.every.set([
    ...slices.map((row) => ({ fact: `the slice "${row.sliceName}"`, signed: row.author })),
    ...states.map((row) => ({ fact: `the state of "${String(row.note)}"`, signed: row.author })),
    ...others.flat().map((row) => ({ fact: row.id, signed: row.author })),
  ]);
});
Then("these are given, each once, and no other:", ({ scene }: Told, table: Table) => {
  const given = scene.every.get();
  expect(given).toHaveLength(table.hashes().length);
  expect(given).toStrictEqual(expect.arrayContaining([...table.hashes()]));
});

When("I open the store", async ({ scene }: Told) => {
  await scene.opensAgain(TEN_SECONDS);
});
Then(
  'it lists the slice "one" and its state, every field as that dalbo wrote it',
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const slices = await listedIn(mine, "sliceAdded");
    const states = await listedIn(mine, "sliceStateSet");
    const [slice, state] = [sliceCalled("one"), stateOf("one")];
    expect(slices).toStrictEqual([rowOf(slice)]);
    expect(states).toStrictEqual([rowOf(state)]);
  },
);
When("I list them again", async ({ scene }: Told) => {
  const mine = await scene.mine();
  const slices = await listedIn(mine, "sliceAdded");
  const states = await listedIn(mine, "sliceStateSet");
  scene.readings.set([
    {
      slices: slices.map(({ sliceName }) => sliceName).toSorted(),
      states: states.map(({ note }) => note),
    },
  ]);
});
Then('I see the slices "one" and "two", and the state of "one"', ({ scene }: Told) => {
  expect(scene.readings.get()).toStrictEqual([{ slices: ["one", "two"], states: ["one"] }]);
});
