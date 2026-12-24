import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import { type DocString, Given, Then } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";

/** `config.json`'s steps (slice-043): edited by hand, as devalbo does it, at any point of a scenario. */

const wordsSchema = defaultBranded("SaidWords", z.string().min(1)).schema();
const configOf = (world: Scenario) => join(rootOf(world.folder), "config.json");

Given("config.json is edited to be:", async (world: Scenario, text: DocString) => {
  await writeFile(configOf(world), `${text.toString()}\n`);
});

Given("config.json is taken away", async (world: Scenario) => {
  await rm(configOf(world));
});

Then(/^stderr says "(.+)" once$/u, (world: Scenario, words: unknown) => {
  const said = wordsSchema.parse(words);
  const saying = world.ran.stderr.split("\n").filter((line) => line.includes(said));
  expect(saying, world.ran.stderr).toHaveLength(1);
});

Then("stderr says nothing of config.json", (world: Scenario) => {
  expect(world.ran.stderr).not.toContain("config.json");
});

Then(/^it prints "(.+)" before "(.+)"$/u, (world: Scenario, first: unknown, then: unknown) => {
  const { stdout } = world.ran;
  const [above, below] = [wordsSchema.parse(first), wordsSchema.parse(then)];
  expect(stdout).toContain(above);
  expect(stdout.indexOf(above)).toBeLessThan(stdout.indexOf(below));
});
