import { existsSync } from "node:fs";
import { readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type FactTypeName, STORE_FILES } from "dalbo-facts";
import { tableNameOf } from "dalbo-store-sqlite";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

const ENDS_ITSELF = join(import.meta.dirname, "endsItself.ts");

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

// Rows a store has lost that no note tells of, as a power cut can leave them (slice-062g's review, cl-rp1/1035, 1).
Given(/^SQLite alone has lost its (?<kind>\w+) facts$/u, (world: Scenario, kind: FactTypeName) => {
  const db = new DatabaseSync(join(storeOf(world.folder), STORE_FILES.sqlite));
  const { changes } = db.prepare(`DELETE FROM "${tableNameOf(kind)}"`).run();
  db.close();
  expect(changes).toBeGreaterThan(0);
});

// Half a step's own limit, so it's the command that's said to go on for ever, and not the step.
Given("a command still going after 30 s is ended", (world: Scenario) => {
  world.setForCommands("NODE_OPTIONS", `--import=${ENDS_ITSELF}`);
  world.setForCommands("TEST_ENDED_AFTER_MS", "30000");
});

Then("no note of a write is left", async (world: Scenario) => {
  await expect(notesOf(world)).resolves.toStrictEqual([]);
});
