import { shownWords } from "dalbo-brands";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { allIn, filesOf, isSeen } from "#tests/helpers/owed/files.ts";
import { keptIn } from "#tests/helpers/owed/keepings.ts";
import { tillCutShort } from "#tests/helpers/owed/killing.ts";
import type { Told } from "#tests/helpers/owed/scene.ts";
import { inTurn } from "#tests/helpers/owed/tries.ts";
import { heldCalled, realCalled, type StepWord } from "#tests/helpers/owed/words.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";

/** A store made: by two at once, by one after another was killed, and by nobody (slice-062d). */

const GOING = shownWords("still going");
const ENDED = shownWords("ended before the other began");

Given(/^a folder with no (?<store>\w+) store in it$/u, ({ scene }: Told, store: StepWord) => {
  scene.disk.set(scene.unmade(realCalled(store)));
});
Given(
  /^for each, a folder with no (?<store>\w+) store in it$/u,
  ({ scene }: Told, store: StepWord) => {
    scene.tried.set(scene.tries.get().map(() => scene.unmade(realCalled(store))));
  },
);
When(
  "in each, two other dalbos make the store at the same moment, and each writes a slice of its own",
  async ({ scene }: Told) => {
    const met = await inTurn(scene.tried.get(), async (disk) => {
      const makers = await Promise.all([disk.maker(), disk.maker()]);
      const going = await Promise.all(
        makers.map((one, at) => one.begins({ does: "write", of: [at === 0 ? "one" : "two"] })),
      );
      const asBegan = going.map((one) => (one.isOver() ? ENDED : GOING));
      // Thrown where either's refused, and why.
      await Promise.all(going.map(({ ended }) => ended()));
      return asBegan;
    });
    scene.asBothBegan.set(met.flat());
  },
);
Then("neither is refused", ({ scene }: Told) => {
  expect(scene.asBothBegan.get()).toHaveLength(2 * scene.tries.get().length);
});
Then("each store lists both slices", async ({ scene }: Told) => {
  for (const disk of scene.tried.get()) {
    const store = await disk.opened(...scene.asMe);
    const names = await namesIn(store);
    expect(names).toStrictEqual(["one", "two"]);
  }
});

Given(
  "another dalbo that was making the store there, and was killed once the first of it was seen on the disk",
  async ({ scene }: Told) => {
    const { kind } = scene.disk.get();
    const partway = await tillCutShort(async () => {
      const tried = scene.unmade(kind);
      const another = await tried.maker();
      const isBegun = () => tried.holds.some((store) => isSeen(tried.top, store));
      const over = await another.killedOnce({ does: "write", of: ["two"] }, isBegun);
      return { over, tried };
    });
    scene.disk.set(partway);
  },
);
When("I make the store there", async ({ scene }: Told) => {
  const disk = scene.disk.get();
  scene.storage.set(disk);
  const made = await disk.makes().catch((error: Error) => error);
  scene.refused.set(made ?? null);
});
Then("I'm not refused", ({ scene }: Told) => {
  expect(scene.refused.get()).toBeNull();
});

Given(
  /^another folder with a (?<store>\w+) store that has the slice "one"$/u,
  async ({ scene }: Told, store: StepWord) => {
    const other = scene.unmade(realCalled(store));
    await other.makes();
    scene.other.set(other);
    const another = await other.maker();
    await another.does({ does: "write", of: ["one"] });
    await another[Symbol.asyncDispose]();
    scene.files.set(filesOf(other.top, heldCalled(store)));
  },
);
When(
  /^I ask in each folder whether a (?<store>\w+) store is there$/u,
  async ({ scene }: Told, store: StepWord) => {
    const isThere = (top: ReturnType<typeof scene.disk.get>["top"]) =>
      keptIn(top, heldCalled(store), (keeping) => Promise.resolve(keeping.isThere()));
    const first = await isThere(scene.disk.get().top);
    const second = await isThere(scene.other.get().top);
    scene.there.set({ first, second });
  },
);
Then("in the first there's none, and the folder is still empty", ({ scene }: Told) => {
  const { top, holds } = scene.disk.get();
  expect(scene.there.get().first).toBe(false);
  expect(holds.flatMap((store) => allIn(top, store))).toStrictEqual([]);
});
Then("in the second there's one, and each of its files is as it was", ({ scene }: Told) => {
  const { top, holds } = scene.other.get();
  const [store] = holds;
  expect(scene.there.get().second).toBe(true);
  expect(scene.files.get().size).toBeGreaterThan(0);
  expect(store === undefined ? null : filesOf(top, store)).toStrictEqual(scene.files.get());
});
