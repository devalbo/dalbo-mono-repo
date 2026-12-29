import { DALBO_SQLITE, knownMigrations } from "dalbo-store-sqlite";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { listingIn } from "#tests/helpers/owed/keepings.ts";
import { madeWithoutLast } from "#tests/helpers/owed/older/leavesSqlite.ts";
import type { Told } from "#tests/helpers/owed/scene.ts";
import { onlyOf } from "#tests/helpers/owed/storage.ts";
import { realCalled, type StepWord } from "#tests/helpers/owed/words.ts";

/** Which migrations a store says it has had (slice-062d). */

Given(
  /^a (?<store>\w+) store made by a dalbo that hadn't this one's last migration$/u,
  ({ scene }: Told, store: StepWord) => {
    const disk = scene.unmade(realCalled(store));
    madeWithoutLast(disk.top);
    scene.disk.set(disk);
  },
);
Given("another that this dalbo made", async ({ scene }: Told) => {
  const other = scene.unmade(scene.disk.get().kind);
  await other.makes();
  scene.other.set(other);
});
When("I ask each which migrations it has had", async ({ scene }: Told) => {
  const [first, second] = [scene.disk.get(), scene.other.get()];
  const had = await listingIn(first.top, onlyOf(first)).listFound();
  const has = await listingIn(second.top, onlyOf(second)).listFound();
  scene.lists.set({ first: had, second: has });
});
const KNOWN = knownMigrations(DALBO_SQLITE.migrations);
Then("the first names all of this dalbo's but the last, in order", ({ scene }: Told) => {
  expect(scene.lists.get().first).toStrictEqual({ is: "list", migrations: KNOWN.slice(0, -1) });
});
Then("the second names all of them, in order", ({ scene }: Told) => {
  expect(scene.lists.get().second).toStrictEqual({ is: "list", migrations: KNOWN });
});
