import { KINDS } from "dalbo-facts";
import type { DalboFacts, FactOf } from "dalbo-facts";
import { emptyRawOf, factOf, fullRawOf, KIND_NAMES, stateSetFact } from "dalbo-facts/shared-test";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { SomeFacts } from "#tests/helpers/owed/running/doing.ts";
import { written } from "#tests/helpers/owed/running/doing.ts";
import { listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import { AT, ME, type StepWord } from "#tests/helpers/owed/words.ts";

/** A fact of every kind dalbo has, written and listed (slice-062d). */

type Kind = (typeof KIND_NAMES)[number];
type Fact = FactOf<DalboFacts>;

/** The text under a step. */
interface Under {
  readonly toString: () => StepWord;
}

/** A measure of dalbo's own, which a repo that lists none takes. */
const MEASURED = { measureName: "folder-lock-waited" };

/** Both facts of a kind, at two times, so that one with nothing it may leave empty is two all the same. */
const bothOf = (kind: Kind): readonly Fact[] => {
  const later = Object.hasOwn(KINDS[kind].shape, "atTime") ? { atTime: AT } : {};
  const known = kind === "measured" ? MEASURED : {};
  return [
    factOf(kind, { ...fullRawOf(kind), ...known }),
    factOf(kind, { ...emptyRawOf(kind), ...known, ...later }),
  ];
};

Given(
  "two facts of each kind dalbo has: one with every field filled, and one with each field empty that may be",
  ({ scene }: Told) => {
    scene.facts.set(KIND_NAMES.flatMap((kind) => bothOf(kind)));
  },
);
Given("a slice's state whose note is:", ({ scene }: Told, note: Under) => {
  scene.facts.set([...scene.facts.get(), stateSetFact({ note: String(note), atTime: AT })]);
});
When("I write them all, and then list each kind", async ({ scene }: Told) => {
  const mine = await scene.mine();
  const [first, ...rest] = scene.facts.get();
  if (first === undefined) throw new Error("no fact was given");
  const facts: SomeFacts = [first, ...rest];
  await written(mine, facts);
  const listed = await Promise.all(KIND_NAMES.map((kind) => listedIn(mine, kind)));
  scene.listed.set(listed.flat());
});

/** Rows in words, whatever order a store gave them in, or their fields. */
const inWords = (rows: readonly WeakKey[]) =>
  rows
    .map((row) => JSON.stringify(Object.entries(row).toSorted(([a], [b]) => (a < b ? -1 : 1))))
    .toSorted();
Then("each fact comes back once, every field as it was written", ({ scene }: Told) => {
  const listed = scene.listed.get().map(({ id: _id, author: _author, ...fields }) => fields);
  const wrote = scene.facts.get().map(({ type: _type, ...fields }) => fields);
  expect(wrote.length).toBeGreaterThanOrEqual(2 * KIND_NAMES.length);
  expect(inWords(listed)).toStrictEqual(inWords(wrote));
});
Then("each is signed cl-vk7", ({ scene }: Told) => {
  expect(new Set(scene.listed.get().map(({ author }) => author))).toStrictEqual(new Set([ME]));
});
Then("each of its stores lists the very same facts", async ({ scene }: Told) => {
  const together = inWords(scene.listed.get());
  const each = await scene.storage.get().each();
  for (const store of each) {
    const listed = await Promise.all(KIND_NAMES.map((kind) => listedIn(store, kind)));
    expect(inWords(listed.flat())).toStrictEqual(together);
  }
});
