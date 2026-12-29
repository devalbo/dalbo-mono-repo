import type { HeldStore } from "dalbo-facts";
import { factOf, fullRawOf, idOf } from "dalbo-facts/shared-test";
import type { RowAsWritten } from "dalbo-store-interface";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { written } from "#tests/helpers/owed/running/doing.ts";
import { hasItsWrite, isJournalThere, lengthsOf } from "#tests/helpers/owed/files.ts";
import { broughtUp, olderLeft, rewroteOld, rowsIn } from "#tests/helpers/owed/older/older.ts";
import { isOld, OLD_ROWS, ONE_OLD, TWO_SLICES } from "#tests/helpers/owed/older/rows.ts";
import { listedIn, type Told } from "#tests/helpers/owed/scene.ts";
import type { OnDisk } from "#tests/helpers/owed/storage.ts";
import { heldCalled, ME, realCalled, type StepWord } from "#tests/helpers/owed/words.ts";

/** An older dalbo's store: brought up, read as it was written, and its old rows written again (slice-062d). */

const heldOf = ({ kind }: OnDisk): HeldStore => heldCalled(kind === "jsonl-fs" ? "json" : kind);

Given(
  /^a (?<store>\w+) store as an older dalbo left it, with the slice "one" signed cl-vk7 and the slice "two" signed cl-rv1$/u,
  async ({ scene }: Told, store: StepWord) => {
    const disk = scene.unmade(realCalled(store));
    await olderLeft(disk.top, heldCalled(store), "two-slices");
    scene.disk.set(disk);
    scene.storage.set(disk);
  },
);
When("I bring the store up to this dalbo", async ({ scene }: Told) => {
  const disk = scene.disk.get();
  await broughtUp(disk.top, heldOf(disk));
});
Then(
  'it lists the slices "one" and "two", each once, with the ids, authors and times they had',
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const listed = await listedIn(mine, "sliceAdded");
    const had = TWO_SLICES.map(({ id, author, fact: { type: _type, ...fields } }) => ({
      ...fields,
      id,
      author,
    }));
    expect(listed).toHaveLength(had.length);
    expect(new Map(listed.map((row) => [row.id, row]))).toStrictEqual(
      new Map(had.map((row) => [row.id, row])),
    );
  },
);
Then(
  "I can write a fact of a kind that the older dalbo hadn't, and see it listed",
  async ({ scene }: Told) => {
    const mine = await scene.mine();
    const relates = factOf("slikRelatesTo", fullRawOf("slikRelatesTo"));
    await written(mine, [relates]);
    const listed = await listedIn(mine, "slikRelatesTo");
    expect(listed.map(({ id }) => id)).toStrictEqual([idOf(relates, ME)]);
  },
);

Given(
  /^a (?<store>\w+) store as an older dalbo left it, with a fact that has a field this dalbo no longer has$/u,
  async ({ scene }: Told, store: StepWord) => {
    const disk = scene.unmade(realCalled(store));
    await olderLeft(disk.top, heldCalled(store), "one-old");
    scene.disk.set(disk);
  },
);
When("I ask for its rows as they were written", async ({ scene }: Told) => {
  const disk = scene.disk.get();
  const first = await rowsIn(disk.top, heldOf(disk));
  const second = await rowsIn(disk.top, heldOf(disk));
  scene.asWritten.set({ first, second });
});
Then("that fact is given once, every field as it was written, that one too", ({ scene }: Told) => {
  const { type, ...fields } = ONE_OLD.fact;
  const given = scene.asWritten.get().first.map(({ at: _at, ...row }) => row);
  expect(given).toStrictEqual([{ type, id: ONE_OLD.id, author: ME, fields }]);
});
Then("asked again, the store gives the very same rows", ({ scene }: Told) => {
  const { first, second } = scene.asWritten.get();
  expect(second).toStrictEqual(first);
});

const MOST = 20;
/** Once a new row is on the disk: Evolu's first author's whole, the JSON store's in its journal, and SQLite's in its `-wal`. */
const newRowSeen = (disk: OnDisk): (() => boolean) => {
  const [top, store] = [disk.top, heldOf(disk)];
  if (store === "evolu") return hasItsWrite(top, store);
  if (store !== "sqlite") return () => isJournalThere(top, store);
  const before = lengthsOf(top, store);
  return () => lengthsOf(top, store) !== before;
};

Given(
  /^two (?<store>\w+) stores as an older dalbo left them, the same old rows in each, some signed cl-vk7 and some cl-rv1$/u,
  async ({ scene }: Told, store: StepWord) => {
    const [first, second] = [scene.unmade(realCalled(store)), scene.unmade(realCalled(store))];
    await olderLeft(first.top, heldCalled(store), "all-old");
    await olderLeft(second.top, heldCalled(store), "all-old");
    scene.disk.set(first);
    scene.other.set(second);
  },
);
Given(
  "another dalbo has written the old rows of the first again, from beginning to end",
  async ({ scene }: Told) => {
    const another = await scene.disk.get().rewriter();
    await another.does({ does: "rewrite", of: [] });
  },
);
Given(
  "another was doing the same in the second, and was killed once a new row was seen on the disk",
  async ({ scene }: Told) => {
    for (const _ of Array.from({ length: MOST })) {
      const disk = scene.other.get();
      const another = await disk.rewriter();
      const over = await another.killedOnce({ does: "rewrite", of: [] }, newRowSeen(disk));
      if (over === "cut short") return;
      const next = scene.unmade(disk.kind);
      await olderLeft(next.top, heldOf(next), "all-old");
      scene.other.set(next);
    }
    throw new Error(`of ${String(MOST)}, none was killed before it ended`);
  },
);
When("I ask the second for the same again", async ({ scene }: Told) => {
  const [first, second] = [scene.disk.get(), scene.other.get()];
  await rewroteOld(second.top, heldOf(second));
  scene.asWritten.set({
    first: await rowsIn(first.top, heldOf(first)),
    second: await rowsIn(second.top, heldOf(second)),
  });
});
Then("neither store has an old row left", ({ scene }: Told) => {
  const { first, second } = scene.asWritten.get();
  expect([...first, ...second].filter((row) => isOld(row))).toStrictEqual([]);
});
Then("the two hold the same rows, each once", ({ scene }: Told) => {
  const { first, second } = scene.asWritten.get();
  const byId = (rows: readonly RowAsWritten[]) =>
    new Map(rows.map(({ at: _at, ...row }) => [row.id, row]));
  expect(byId(second)).toStrictEqual(byId(first));
  expect([first.length, second.length]).toStrictEqual([OLD_ROWS.length, OLD_ROWS.length]);
});
