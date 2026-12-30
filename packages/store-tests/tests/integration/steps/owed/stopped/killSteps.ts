import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { factsOf, written } from "#tests/helpers/owed/running/doing.ts";
import { caught, stoppedBy, THREE, WRITES } from "#tests/helpers/owed/killing.ts";
import type { Killed } from "#tests/helpers/owed/laterSlots.ts";
import type { Told } from "#tests/helpers/owed/scene.ts";
import { onlyOf } from "#tests/helpers/owed/storage.ts";
import { inTurn, triesNow, type Try } from "#tests/helpers/owed/tries.ts";
import { realCalled, type StepWord } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";

/** Another dalbo killed as it writes, by the system and not by itself (slice-062d, Design 8). */

const afterTheFirst = (tries: readonly Try[]): readonly Try[] => tries.filter((one) => one > 1);

Given(/^three empty (?<store>\w+) stores$/u, ({ scene }: Told, store: StepWord) => {
  scene.disk.set(scene.unmade(realCalled(store)));
});
Given(
  'in each, another dalbo that writes the slices "one", "two" and "three" together',
  ({ scene }: Told) => {
    scene.killed.set([]);
  },
);
Given("the first is killed before its write begins", async ({ scene }: Told) => {
  const first = await stoppedBy(scene.disk.get(), "before it began", async (disk) => {
    const another = await disk.another();
    await another.killed();
  });
  scene.killed.set([first]);
});
Given(
  "the second is killed once its write is seen on the disk, and before it ends",
  async ({ scene }: Told) => {
    const disk = scene.disk.get();
    const second = await caught(() => scene.unmade(disk.kind), onlyOf(disk));
    scene.killed.set([...scene.killed.get(), second]);
  },
);
Given(
  "the third is killed once it has been told that its write is done",
  async ({ scene }: Told) => {
    const { kind } = scene.disk.get();
    const third = await stoppedBy(scene.unmade(kind), "once it was told", async (disk) => {
      const another = await disk.another();
      const from = performance.now();
      await another.does(WRITES);
      scene.lasted.set(performance.now() - from);
      await another.killed();
    });
    scene.killed.set([...scene.killed.get(), third]);
  },
);
Given(
  "the same is done in a store more for each try after the first, killed at a moment of its own",
  async ({ scene }: Told) => {
    const { kind } = scene.disk.get();
    // The run's tries spread over a write, so that no two rows have the same moment.
    const spread = scene.lasted.get() / triesNow();
    const more = await inTurn(afterTheFirst(scene.tries.get()), (one) => {
      const wait = spread * (one - 1);
      return stoppedBy(scene.unmade(kind), "by time", async (disk) => {
        const another = await disk.another();
        const from = performance.now();
        await another.killedOnce(WRITES, () => performance.now() - from >= wait);
      });
    });
    scene.killed.set([...scene.killed.get(), ...more]);
  },
);
When("I open each store and list its slices", async ({ scene }: Told) => {
  const listed = await Promise.all(
    scene.killed.get().map(async (one) => {
      const store = await one.disk.opened(...scene.asMe);
      const lists = await namesIn(store);
      return { ...one, lists };
    }),
  );
  scene.killed.set(listed);
});

const listsOf = ({ scene }: Told, when: Killed["when"]) =>
  scene.killed
    .get()
    .filter((one) => one.when === when)
    .map(({ lists }) => lists);
const ALL = THREE.toSorted();
Then("the first has none of the three", (told: Told) => {
  expect(listsOf(told, "before it began")).toStrictEqual([[]]);
});
Then("the third has all three", (told: Told) => {
  expect(listsOf(told, "once it was told")).toStrictEqual([ALL]);
});
Then("each of the others has all three, or none", (told: Told) => {
  const more = afterTheFirst(told.scene.tries.get());
  const others = [...listsOf(told, "once it was seen"), ...listsOf(told, "by time")];
  expect(others).toHaveLength(1 + more.length);
  expect(others.filter(({ length }) => length > 0)).toStrictEqual(
    others.filter((lists) => lists.join(",") === ALL.join(",")),
  );
});
Then('in each I can write the slice "four", and see it listed', async ({ scene }: Told) => {
  for (const { disk, lists } of scene.killed.get()) {
    const store = await disk.opened(...scene.asMe);
    await written(store, factsOf(["four"], "nothing"));
    const names = await namesIn(store);
    expect(names).toStrictEqual([...lists, "four"].toSorted());
  }
});
