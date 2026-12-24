import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import { STORE_FILES } from "dalbo-facts";
import { type DocString, Given, Then } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";

/** `config.json`'s steps (slice-043): edited by hand, as devalbo does it, at any point of a scenario. */

const wordsSchema = defaultBranded("SaidWords", z.string().min(1)).schema();
const configOf = (world: Scenario) => join(rootOf(world.folder), "config.json");

Given("config.json is edited to be:", async (world: Scenario, text: DocString) => {
  await mkdir(dirname(configOf(world)), { recursive: true });
  await writeFile(configOf(world), `${text.toString()}\n`);
});

Given("config.json is taken away", async (world: Scenario) => {
  await rm(configOf(world));
});

Given("config.json's copy is put back by hand", async (world: Scenario) => {
  await copyFile(world.path(join("store", STORE_FILES.configBackup)), configOf(world));
});

Then(/^stderr says "(.+)" once$/u, (world: Scenario, words: z.input<typeof wordsSchema>) => {
  const said = wordsSchema.parse(words);
  const saying = world.ran.stderr.split("\n").filter((line) => line.includes(said));
  expect(saying, world.ran.stderr).toHaveLength(1);
});

Then("stderr says nothing of config.json", (world: Scenario) => {
  expect(world.ran.stderr).not.toContain("config.json");
});
