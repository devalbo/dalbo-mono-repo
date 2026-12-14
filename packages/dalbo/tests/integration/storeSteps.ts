import { FACT_TYPES } from "../../src/commands/factsCopy.ts";
import { Before, Given, Then } from "quickpickle";
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { expect } from "vitest";
import { z } from "zod";
import { Scenario, setStore } from "../helpers/featureWorld.ts";
import { storeOf } from "../helpers/realDalbo.ts";

/**
 * The features' steps about the store (slice-003a1, Design 1, implementation, chosen 8): the set's
 * store, dalbo's own default, and what each store holds, read by the set. Beside steps.ts, which
 * holds the rest.
 */

// A scenario about the pair, or one store alone, in the parity set only (slice-003a1, chosen 8).
Before((world: Scenario) => {
  if (world.tagsMatch(["@parity"]) !== null && setStore() !== "parity") {
    world.context.skip();
  }
  return Promise.resolve();
});

// Every feature's Background (the Gherkin style guide's rule 8): the set's store named, the
// scenario's store folder empty, then set up by `init --store` with the set's store (slice-003a2c).
Given("the store is the set's", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  const store = setStore();
  expect(store).toMatch(/^(?:sqlite|evolu|parity)$/u);
  expect(existsSync(folder) ? await readdir(folder) : []).toEqual([]);
  await world.setUp(`pnpm dalbo init --store ${store} --author devalbo`);
});

// dalbo's own default, not the set's (G3): DALBO_STORE passed empty, which dalbo reads as unset.
Given("DALBO_STORE is unset", (world: Scenario) => {
  world.unsetStore();
});

const factTypeSchema = z.enum(FACT_TYPES);

/** How many facts of `type` SQLite, or Evolu (every author's database together), holds. */
const heldIn = async (world: Scenario, where: "sqlite" | "evolu", type: string): Promise<number> =>
  z.number().parse((await world.storeCounts())[`${where} ${factTypeSchema.parse(type)}`] ?? 0);

// The set's stores hold N, and any other none: SQLite N and Evolu 0 in the SQLite set; both N in
// parity, as it reads them (cl-rv1's W1 on slice-002a3: "the store" said which).
Then(
  /^the stores hold (\d+) (\w+) facts$/u,
  async (world: Scenario, count: string, type: string) => {
    const kind = setStore();
    expect([await heldIn(world, "sqlite", type), await heldIn(world, "evolu", type)]).toEqual([
      kind === "evolu" ? 0 : Number(count),
      kind === "sqlite" ? 0 : Number(count),
    ]);
  },
);

Then(
  /^(SQLite|Evolu) holds (\d+) (\w+) facts$/u,
  async (world: Scenario, where: string, count: string, type: string) => {
    expect(await heldIn(world, where === "SQLite" ? "sqlite" : "evolu", type)).toBe(Number(count));
  },
);

// Two files the same, byte for byte: an export of an imported store, and the zip it came from
// (slice-003a2d, Design 5).
Then(/^(\S+) is (\S+), byte for byte$/u, async (world: Scenario, one: string, other: string) => {
  expect(await readFile(world.path(one))).toEqual(await readFile(world.path(other)));
});
