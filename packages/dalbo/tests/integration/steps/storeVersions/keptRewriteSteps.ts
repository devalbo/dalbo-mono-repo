import { writeFile } from "node:fs/promises";
import { agentSchema, databaseStoreSchema, defaultLabelsBlob } from "dalbo-facts";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import { checkedRowsIn } from "#src/facts/migrating/readOld.ts";
import { REWRITE_KEPT_FILES } from "#src/facts/migrating/rewriteKept.contract.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { keptIn, MAKING } from "#tests/helpers/sqlite/kept.ts";
import { folderOf, migrationsRun, oldStore } from "./ownList.ts";

/** What a rewrite comes of, kept by a `facts migrate` that stopped (slice-062b, Design 6). */

const { sqlite } = databaseStoreSchema.enum;
const RUNNER = agentSchema.parse("cl-b");

/** What a run that stopped is found to have left. */
const leftIn = (world: Scenario) => MAKING.rewriteFiles.left(folderOf(world), sqlite);

// As a kill between its migrations and its rewrite leaves it, and with no backup: what it kept is all there is of the dropped table's rows.
Given(
  "a facts migrate by cl-b of an older dalbo's SQLite file stopped partway, what it kept there",
  async (world: Scenario) => {
    await oldStore(world);
    const folder = folderOf(world);
    const rows = await checkedRowsIn(keptIn(folder));
    const labelsBlob = await defaultLabelsBlob();
    const kept = { runner: RUNNER, migration: REWRITES, labelsBlob, rows };
    await MAKING.rewriteFiles.keep(folder, sqlite, kept);
    await migrationsRun(world);
  },
);

Given("what it kept is cut short", async (world: Scenario) => {
  world.brokenByHand();
  await writeFile(`${folderOf(world)}/${REWRITE_KEPT_FILES.sqlite}`, '{"format":1,');
});

Then("nothing a stopped run kept is there", async (world: Scenario) => {
  const left = await leftIn(world);
  expect(left).toStrictEqual({ is: "none" });
});

Then("what a stopped run kept is still there", async (world: Scenario) => {
  const { is } = await leftIn(world);
  expect(is).toBe("unusable");
});

Then("each migrated label in SQLite's file is cl-b's", async (world: Scenario) => {
  const rows = await checkedRowsIn(keptIn(folderOf(world)));
  const labels = rows.filter(({ fields: { label } }) => label === "migrated");
  expect(new Set(labels.map(({ author }) => author))).toStrictEqual(new Set([RUNNER]));
});
