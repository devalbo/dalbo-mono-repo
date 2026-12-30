import { existsSync } from "node:fs";
import { readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/** The notes that writes leave, in the store's folder (slice-062g, Design 1): spoilt, lost, and gone. */

const notesIn = (world: Scenario) => join(storeOf(world.folder), "unfinished");
/** Every note there is, by its file's name. */
const notesOf = (world: Scenario) => {
  const folder = notesIn(world);
  return existsSync(folder) ? readdir(folder) : Promise.resolve([]);
};

Given("the note it left can't be read", async (world: Scenario) => {
  const notes = await notesOf(world);
  expect(notes).toHaveLength(1);
  await Promise.all(notes.map((name) => writeFile(join(notesIn(world), name), "{")));
});

// As after a power cut, which can lose SQLite's last commit and leave no note of it.
Given("the note it left is lost", async (world: Scenario) => {
  await expect(notesOf(world)).resolves.toHaveLength(1);
  await rm(notesIn(world), { recursive: true });
});

Then("no note of a write is left", async (world: Scenario) => {
  await expect(notesOf(world)).resolves.toStrictEqual([]);
});
