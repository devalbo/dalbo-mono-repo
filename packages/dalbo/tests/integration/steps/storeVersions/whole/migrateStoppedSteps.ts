import { existsSync } from "node:fs";
import { join } from "node:path";
import { agentSchema } from "dalbo-facts";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import { folderOf } from "#tests/integration/steps/storeVersions/ownList.ts";
import { storesMade } from "./storesNow.ts";

/** A real `facts migrate` killed partway (slice-062h), and the file that says one was. */

const KILLED_AT = join(import.meta.dirname, "migrateStoppedAt.ts");

Given(
  /^(?<who>\S+)'s facts migrate was killed (?<when>once .+|before .+)$/u,
  reading(wordsOf([agentSchema, saidSchema]), async (world, who, when) => {
    // The scenario's own words, as one: a place `migrateStoppedAt.ts` doesn't know is never got to, and fails here.
    const place = when.replaceAll("'", "").replaceAll(" ", "-");
    const told = world.path(`migrate-stopped-${who}`);
    const at = `TEST_MIGRATE_AT=${place} TEST_MIGRATE_TOLD=${told} TEST_MIGRATE_IN=${folderOf(world)}`;
    const line = `NODE_OPTIONS=--import=${KILLED_AT} ${at} pnpm dalbo facts migrate --author ${who}`;
    const { stdout, stderr } = await world.run(line);
    expect(existsSync(told), `it never got so far\n${stdout}${stderr}`).toBe(true);
    await storesMade(world);
  }),
);

const keptIn = (world: Scenario) => join(folderOf(world), "dalbo-store-migrating.json");

Given("no run's file is there", (world: Scenario) => {
  expect(existsSync(keptIn(world))).toBe(false);
});
Then("no run's file is left", (world: Scenario) => {
  expect(existsSync(keptIn(world))).toBe(false);
});
Then("a run's file is left", (world: Scenario) => {
  expect(existsSync(keptIn(world))).toBe(true);
});
