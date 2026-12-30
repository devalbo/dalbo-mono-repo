import type { RowAsWritten } from "dalbo-store-interface";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { hasItsWrite, isJournalThere, isWrittenIn } from "#tests/helpers/owed/files.ts";
import { broughtUp, olderLeft, rewroteOld, rowsIn } from "#tests/helpers/owed/older/older.ts";
import { isOld, NEW_ID, OLD_ROWS } from "#tests/helpers/owed/older/rows.ts";
import { tillCutShort } from "#tests/helpers/owed/killing.ts";
import type { Told } from "#tests/helpers/owed/scene.ts";
import { type OnDisk, onlyOf } from "#tests/helpers/owed/storage.ts";
import { heldCalled, realCalled, type StepWord } from "#tests/helpers/owed/words.ts";

/** An older dalbo's rows written again, and that stopped partway (slice-062d). */

/** Once a new row is on the disk: Evolu's first author's whole, the JSON store's in its journal, and SQLite's in its `-wal`. */
const newRowSeen = (disk: OnDisk): (() => boolean) => {
  const [top, store] = [disk.top, onlyOf(disk)];
  if (store === "evolu") return hasItsWrite(top, store);
  if (store !== "sqlite") return () => isJournalThere(top, store);
  // Its migration changes the files first, so it's the row itself that's looked for.
  return () => isWrittenIn(top, store, NEW_ID);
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
    const { kind } = scene.other.get();
    const second = await tillCutShort(async () => {
      const tried = scene.unmade(kind);
      await olderLeft(tried.top, onlyOf(tried), "all-old");
      const another = await tried.rewriter();
      const over = await another.killedOnce({ does: "rewrite", of: [] }, newRowSeen(tried));
      return { over, tried };
    });
    scene.other.set(second);
  },
);
Given(
  "another brought the second up to this dalbo's version, and was stopped before it wrote a row again",
  async ({ scene }: Told) => {
    const second = scene.other.get();
    await broughtUp(second.top, onlyOf(second));
  },
);
When("I ask the second for the same again", async ({ scene }: Told) => {
  const [first, second] = [scene.disk.get(), scene.other.get()];
  await rewroteOld(second.top, onlyOf(second));
  const inFirst = await rowsIn(first.top, onlyOf(first));
  const inSecond = await rowsIn(second.top, onlyOf(second));
  scene.asWritten.set({ first: inFirst, second: inSecond });
});
Then("neither store has an old row left", ({ scene }: Told) => {
  const { first, second } = scene.asWritten.get();
  expect([...first, ...second].filter((row) => isOld(row))).toStrictEqual([]);
});
const byId = (rows: readonly RowAsWritten[]) =>
  new Map(rows.map(({ at: _at, ...row }) => [row.id, row]));
Then("the two hold the same rows, each once", ({ scene }: Told) => {
  const { first, second } = scene.asWritten.get();
  expect(byId(second)).toStrictEqual(byId(first));
  expect([first.length, second.length]).toStrictEqual([OLD_ROWS.length, OLD_ROWS.length]);
});
