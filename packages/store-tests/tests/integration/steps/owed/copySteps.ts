import { mkdirSync } from "node:fs";
import { TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, knownMigrations, makeSqliteStore } from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { copyingIn, listingIn } from "#tests/helpers/owed/keepings.ts";
import { migrationsBut } from "#tests/helpers/owed/older/leaves.ts";
import { begins, type Told } from "#tests/helpers/owed/scene.ts";
import { heldCalled, realCalled, type StepWord } from "#tests/helpers/owed/words.ts";
import { oneMore } from "#tests/helpers/owed/running/told.ts";
import { namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { configIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** What some stores offer of themselves whole: a copy, and the list of their migrations (slice-062d). */

Given(
  /^a (?<store>\w+) store that another dalbo keeps writing to, two slices at a time$/u,
  async (told: Told, store: StepWord) => {
    const { scene } = told;
    await begins(told, realCalled(store));
    const another = await scene.disk.get().another();
    scene.another.set(another);
    scene.going.set(await another.begins({ does: "write-pairs", of: [] }));
  },
);
When("I copy the store to a new folder", async ({ scene }: Told) => {
  const { kind, top, holds } = scene.disk.get();
  const [store] = holds;
  const copy = scene.unmade(kind);
  const to = storeFolderIn(copy.top);
  mkdirSync(to, { recursive: true });
  scene.before.set(scene.going.get().soFar());
  await copyingIn(top, store).copiedTo(to);
  await configIn(copy.top, kind);
  scene.other.set(copy);
});
Then("the other dalbo has written again since the copy began", async ({ scene }: Told) => {
  const going = scene.going.get();
  // Its next, where the copy was over before it: it was writing all along, and the copy didn't stop it.
  await going.wrote(oneMore(scene.before.get()));
  expect(going.soFar()).toBeGreaterThan(scene.before.get());
  await scene.another.get().does({ does: "stop", of: [] });
  await going.ended();
});
Then("the copy opens, and has at least one write", async ({ scene }: Told) => {
  const [copy] = await scene.other.get().each();
  const names = copy === undefined ? [] : await namesIn(copy);
  scene.names.set(names);
  expect(names.length).toBeGreaterThan(0);
});
Then("it has both slices of each write, or neither", ({ scene }: Told) => {
  const names = scene.names.get();
  const writes = [...new Set(names.map((name) => name.slice(0, -2)))];
  expect(names).toStrictEqual(writes.flatMap((write) => [`${write} a`, `${write} b`]).toSorted());
});

Given(
  /^a (?<store>\w+) store made by a dalbo that hadn't this one's last migration$/u,
  ({ scene }: Told, store: StepWord) => {
    const disk = scene.unmade(realCalled(store));
    const folder = storeFolderIn(disk.top);
    mkdirSync(folder, { recursive: true });
    const older = { ...DALBO_SQLITE, migrations: migrationsBut(1) };
    makeSqliteStore(older, sqliteIn(folder), TEN_SECONDS, NODE_TIMING);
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
  const store = heldCalled(first.kind);
  scene.lists.set({
    first: await listingIn(first.top, store).listFound(),
    second: await listingIn(second.top, store).listFound(),
  });
});
const KNOWN = knownMigrations(DALBO_SQLITE.migrations);
Then("the first names all of this dalbo's but the last, in order", ({ scene }: Told) => {
  expect(scene.lists.get().first).toStrictEqual({ is: "list", migrations: KNOWN.slice(0, -1) });
});
Then("the second names all of them, in order", ({ scene }: Told) => {
  expect(scene.lists.get().second).toStrictEqual({ is: "list", migrations: KNOWN });
});
