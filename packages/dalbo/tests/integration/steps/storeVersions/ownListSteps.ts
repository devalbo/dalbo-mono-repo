import { readFileSync } from "node:fs";
import { rm, writeFile } from "node:fs/promises";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import { checkedRowsIn } from "#src/facts/migrating/readOld.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { keptIn } from "#tests/helpers/sqlite/kept.ts";
import { factTypeSchema, manySchema, reading, wordsOf } from "#tests/integration/steps/reading.ts";
import {
  fileOf,
  folderOf,
  migrationsRun,
  oldAndEmpty,
  oldFile,
  oldStore,
  somebodyElses,
  takenAway,
} from "./ownList.ts";

/** SQLite's own list, and what its config says of it, made to differ in each way they come to (slice-062, Designs 4 to 6). */

/** The bytes SQLite's file had as the scenario left it. */
const bytes = new WeakMap<Scenario, ReturnType<typeof readFileSync>>();

Given("SQLite's file is empty", async (world: Scenario) => {
  world.brokenByHand();
  await takenAway(world);
  await writeFile(fileOf(world), "");
  bytes.set(world, readFileSync(fileOf(world)));
});

Given("SQLite's file is somebody else's", async (world: Scenario) => {
  world.brokenByHand();
  await takenAway(world);
  somebodyElses(world);
  bytes.set(world, readFileSync(fileOf(world)));
});

Then("SQLite's file is byte for byte as it was", (world: Scenario) => {
  expect(readFileSync(fileOf(world))).toStrictEqual(bytes.get(world));
});

// An old copy put back by hand under a config that's ahead of it.
Given("SQLite's file is an older dalbo's, put back", oldFile);

Given("SQLite's file is an older dalbo's with no row in it, put back", oldAndEmpty);

// The whole run is what makes the backup; then the file and the config are as a stop between its migrations and its rewrite leaves them.
Given(
  "a facts migrate of an older dalbo's SQLite file stopped partway",
  async (world: Scenario) => {
    await oldStore(world);
    await world.setUp("DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo");
    await oldStore(world);
    await migrationsRun(world);
  },
);

Given("its backup is gone", async (world: Scenario) => {
  await rm(`${folderOf(world)}/../backups`, { recursive: true });
});

const manyOfType = wordsOf([manySchema, factTypeSchema]);

Then(
  /^SQLite's file holds (?<many>\d+) (?<type>\w+)$/u,
  reading(manyOfType, async (world, many, type) => {
    const rows = await checkedRowsIn(keptIn(folderOf(world)));
    expect(rows.filter((row) => row.type === type)).toHaveLength(many);
  }),
);
