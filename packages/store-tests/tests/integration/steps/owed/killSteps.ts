import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { factsOf, written } from "#tests/helpers/owed/running/doing.ts";
import { lengthsOf } from "#tests/helpers/owed/files.ts";
import type { Killed, Told } from "#tests/helpers/owed/scene.ts";
import type { OnDisk } from "#tests/helpers/owed/storage.ts";
import { MORE_TRIES } from "#tests/helpers/owed/tries.ts";
import { heldCalled, realCalled, type StepWord } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";

/** Another dalbo killed as it writes, by the system and not by itself (slice-062d, Design 8). */

const THREE = ["one", "two", "three"];
const WRITES = { does: "write", of: THREE } as const;
/** So many stores are tried for one caught between its first byte and its end. */
const MOST = 20;

type Kills = (disk: OnDisk) => Promise<void>;
const stoppedBy = async (disk: OnDisk, when: Killed["when"], kills: Kills): Promise<Killed> => {
  await disk.makes();
  await kills(disk);
  return { disk, when, lists: [] };
};

/** One killed with some of its write on the disk and no word yet that it's done; thrown where none was caught. */
const caught = async (
  unmade: () => OnDisk,
  store: ReturnType<typeof heldCalled>,
): Promise<Killed> => {
  for (const next of Array.from({ length: MOST }, () => unmade)) {
    const disk = next();
    await disk.makes();
    const another = await disk.another();
    const before = lengthsOf(disk.top, store);
    const over = await another.killedOnce(WRITES, () => lengthsOf(disk.top, store) !== before);
    if (over === "cut short") return { disk, when: "once it was seen", lists: [] };
  }
  throw new Error(`of ${String(MOST)} writes, none was killed before it ended`);
};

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
    const { kind, holds } = scene.disk.get();
    const [store] = holds;
    if (store === undefined) return;
    const second = await caught(() => scene.unmade(kind), store);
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
  /^the same is done in as many stores more as this run tries, each killed at a moment of its own: .+$/u,
  async ({ scene }: Told) => {
    const { kind } = scene.disk.get();
    const more: Killed[] = [];
    for (const [at] of Array.from({ length: MORE_TRIES }).entries()) {
      const wait = (scene.lasted.get() * (at + 1)) / (MORE_TRIES + 1);
      const one = await stoppedBy(scene.unmade(kind), "by time", async (disk) => {
        const another = await disk.another();
        const from = performance.now();
        await another.killedOnce(WRITES, () => performance.now() - from >= wait);
      });
      more.push(one);
    }
    scene.killed.set([...scene.killed.get(), ...more]);
  },
);
When("I open each store and list its slices", async ({ scene }: Told) => {
  const listed = await Promise.all(
    scene.killed.get().map(async (one) => {
      const [store] = await one.disk.each();
      const lists = store === undefined ? [] : await namesIn(store);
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
  const others = [...listsOf(told, "once it was seen"), ...listsOf(told, "by time")];
  expect(others).toHaveLength(1 + MORE_TRIES);
  expect(others.filter(({ length }) => length > 0)).toStrictEqual(
    others.filter((lists) => lists.join() === ALL.join()),
  );
});
Then('in each I can write the slice "four", and see it listed', async ({ scene }: Told) => {
  for (const { disk, lists } of scene.killed.get()) {
    const [store] = await disk.each();
    if (store === undefined) throw new Error("there's no store");
    await written(store, factsOf(["four"], "nothing"));
    const names = await namesIn(store);
    expect(names).toStrictEqual([...lists, "four"].toSorted());
  }
});
