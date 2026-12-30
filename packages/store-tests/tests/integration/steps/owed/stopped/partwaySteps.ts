import type { HeldStore } from "dalbo-facts";
import { slicesLacking } from "dalbo/shared-test";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { factsOf, written } from "#tests/helpers/owed/running/doing.ts";
import { hasItsWrite, takeNotesAway } from "#tests/helpers/owed/files.ts";
import { listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import type { OnDisk } from "#tests/helpers/owed/storage.ts";
import { heldCalled, holdsOf, quoted, type StepWord } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";

/** Stores kept together that differ, since a write of theirs was stopped between two of them (slice-062d, Design 8). */

/** So many stores are tried for one killed between the two. */
const MOST = 20;
const BOTH = ["two", "three"];

const isIn = async (disk: OnDisk, store: HeldStore): Promise<StepWord> => {
  await using opened = await disk.alone(store);
  const names = await namesIn(opened);
  return names.join(",");
};
/** Killed as soon as `first` has its write, and looked at then: caught where it has the write, and `next` hasn't. */
const isCaught = async (disk: OnDisk, first: HeldStore, next: HeldStore): Promise<boolean> => {
  const another = await disk.another();
  await another.killedOnce({ does: "write", of: BOTH }, hasItsWrite(disk.top, first));
  const has = await isIn(disk, first);
  const lacks = await isIn(disk, next);
  return has === "one,three,two" && lacks === "one";
};

Given(
  /^another dalbo that was writing the slices "two" and "three" together, and killed once (?<first>\w+) had it and (?<next>\w+) hadn't$/u,
  async ({ scene }: Told, first: StepWord, next: StepWord) => {
    await scene.letsGo();
    const { kind } = scene.disk.get();
    for (const _ of Array.from({ length: MOST })) {
      const disk = scene.unmade(kind);
      await disk.makes();
      const mine = await disk.opened(...scene.asMe);
      await written(mine, factsOf(["one"], "nothing"));
      await mine[Symbol.asyncDispose]();
      const isIt = await isCaught(disk, heldCalled(first), heldCalled(next));
      if (isIt) {
        scene.disk.set(disk);
        scene.storage.set(disk);
        return;
      }
    }
    throw new Error(`of ${String(MOST)} writes, none was killed between ${first} and ${next}`);
  },
);
Given(
  'another dalbo that was writing the slices "two" and "three" together, and failed once it had written, and before it ended',
  async ({ scene }: Told) => {
    const another = await scene.storage.get().another();
    const failing = another.does({ does: "write-and-fail", of: BOTH });
    await expect(failing).rejects.toThrow("it failed once it had written");
  },
);
When("I read the slices", async ({ scene }: Told) => {
  const mine = await scene.mine();
  const read = await listedIn(mine, "sliceAdded").catch((error: Error) => error);
  scene.refused.set(read instanceof Error ? read : null);
  const slices = read instanceof Error ? [] : read.map(({ sliceName }) => sliceName);
  scene.readings.set([{ slices, states: [] }]);
});
Given("its note of what it was writing is gone", ({ scene }: Told) => {
  takeNotesAway(scene.disk.get().top);
});
Then(/^I'm given (?<slices>the slices .+)$/u, ({ scene }: Told, slices: StepWord) => {
  expect(scene.refused.get()).toBeNull();
  const names = scene.readings.get().flatMap((reading) => reading.slices);
  expect(names.toSorted()).toStrictEqual(quoted(slices).toSorted());
});
When(
  /^(?<writer>I|its own writer) next writes the slice "four"$/u,
  async ({ scene }: Told, writer: StepWord) => {
    if (writer === "I") {
      const mine = await scene.mine();
      await written(mine, factsOf(["four"], "nothing"));
      return;
    }
    const another = await scene.storage.get().another();
    await another.does({ does: "write", of: ["four"] });
  },
);
Then(
  /^I'm told that (?<lacks>[a-z ]+) lacks both, and that (?<has>[a-z ]+) has them$/u,
  ({ scene }: Told, lacks: StepWord, has: StepWord) => {
    const refused = scene.refused.get();
    const lacking = holdsOf(lacks);
    expect(new Set(slicesLacking(refused))).toStrictEqual(
      new Set(BOTH.flatMap((name) => lacking.map((store) => `${name}: ${store}`))),
    );
    expect(holdsOf(has).filter((store) => lacking.includes(store))).toStrictEqual([]);
  },
);
Then(
  /^(?<which>[a-z ]+), opened alone, lists (?<slices>the slices? .+?)(?: alone)?$/u,
  async ({ scene }: Told, which: StepWord, slices: StepWord) => {
    for (const store of holdsOf(which)) {
      const names = await isIn(scene.disk.get(), store);
      expect(names).toBe(slices.includes("two") ? "one,three,two" : "one");
    }
  },
);
