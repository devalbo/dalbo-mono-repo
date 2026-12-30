import { filePathSchema, JSONL_FS } from "dalbo-facts";
import type { Inferred } from "dalbo-brands";
import { type RowCount, rowCountSchema } from "#tests/helpers/sets/sets.contract.ts";
import { factTypeSchema, manySchema, reading, wordsOf } from "./reading.ts";
import { After, Before, Given, Then } from "quickpickle";
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { expect } from "vitest";
import { z } from "zod";
import { Scenario } from "#tests/helpers/featureWorld.ts";
import { setStore } from "#tests/helpers/sets/setStore.ts";
import { wrongAtItsEnd } from "#tests/helpers/sets/lookedAt.ts";
import { setsFor, storeSetupOf } from "#tests/helpers/sets/which/setsFor.ts";
import { testRunOf } from "dalbo-vitest-preset";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/**
 * The features' steps about the store (slice-003a1, Design 1, implementation, chosen 8): the set's
 * store, dalbo's own default, and what each store holds, read by the set. Beside steps.ts, which
 * holds the rest.
 */

/**
 * Which sets a scenario runs on, by its `store-setup` tag and the run (slice-031d): asked here, once, for them all.
 * One about the pair is set up as it, all the stores together being the set's other scenarios' (slice-003a3).
 */
Before((world: Scenario) => {
  const setup = storeSetupOf(world.info.tags);
  if (!setsFor(setup, testRunOf()).has(setStore())) world.context.skip();
  if (setup === "sqlite-and-evolu") world.aboutThePair();
  return Promise.resolve();
});

// After every other `After`: a holder let go, and what a step made read-only as it was (`Scenario.remove`).
After({
  weight: 1,
  f: async (world: Scenario) => {
    if (setStore() !== "all-together") return;
    const { tags, errors } = world.info;
    const wrong = await wrongAtItsEnd(world.folder, world.apart, {
      setup: storeSetupOf(tags),
      tags,
    });
    if (wrong === null) return;
    // One that failed already keeps its own error first.
    const failed: unknown = errors.at(-1);
    if (failed instanceof Error) failed.message = `${failed.message}\n\n${wrong}`;
    else throw new Error(wrong);
  },
});

// Every feature's Background (the Gherkin style guide's rule 8): the set's store named, the
// scenario's store folder empty, then set up by `init --store` with the set's store (slice-003a2c).
Given("the store is the set's", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  const names = await (existsSync(folder) ? readdir(folder) : []);
  expect(names).toStrictEqual([]);
  expect(existsSync(logsOf(world.folder))).toBe(false);
  await world.setUp(`pnpm dalbo init ${world.initStore()} --author devalbo`);
});

// dalbo's own default, not the set's (G3): DALBO_STORE passed empty, which dalbo reads as unset.
Given("DALBO_STORE is unset", (world: Scenario) => {
  world.unsetStore();
});

// No relay reached (slice-030, item 175): each author's Evolu database holds what it wrote alone.
Given("no relay runs", (world: Scenario) => {
  world.withoutRelay();
});

/**
 * How many facts of `type` SQLite, Evolu (every author's database together) or the JSON store (its
 * logs, every line read) holds.
 */
const heldIn = async (
  world: Scenario,
  where: "sqlite" | "evolu" | typeof JSONL_FS,
  type: Inferred<typeof factTypeSchema>,
): Promise<RowCount> => {
  const counts = await world.storeCounts();
  return rowCountSchema.parse(counts[`${where} ${type}`] ?? 0);
};

// The set's stores hold N, and any other none: SQLite N and the others 0 in the SQLite set; all
// three N in parity, the trio (cl-rv1's W1 on slice-002a3: "the store" said which; slice-003a3, H3).
Then(
  /^the stores hold (\d+) (\w+) facts$/u,
  reading(wordsOf([manySchema, factTypeSchema]), async (world, count, type) => {
    // One at a time: Evolu's open changes the folder the process is in, and back.
    const sqlite = await heldIn(world, "sqlite", type);
    const evolu = await heldIn(world, "evolu", type);
    const json = await heldIn(world, JSONL_FS, type);
    expect({ sqlite, evolu, json }).toStrictEqual({
      sqlite: world.holds("sqlite") ? count : 0,
      evolu: world.holds("evolu") ? count : 0,
      json: world.holds(JSONL_FS) ? count : 0,
    });
  }),
);

Then(
  /^(SQLite|Evolu) holds (\d+) (\w+) facts$/u,
  reading(
    wordsOf([z.enum(["SQLite", "Evolu"]), manySchema, factTypeSchema]),
    async (world, where, count, type) => {
      const held = await heldIn(world, where === "SQLite" ? "sqlite" : "evolu", type);
      expect(held).toBe(count);
    },
  ),
);

// Two files the same, byte for byte: an export of an imported store, and the zip it came from
// (slice-003a2d, Design 5).
Then(
  /^(\S+) is (\S+), byte for byte$/u,
  reading(wordsOf([filePathSchema, filePathSchema]), async (world, one, other) => {
    const first = await readFile(world.path(one));
    const second = await readFile(world.path(other));
    expect(first).toStrictEqual(second);
  }),
);

// `it refuses, <CODE>[, naming <thing>]` and `it says "<line>"` are cl-rv1's, in `sliks/` (the
// reconciliation took them, planning 1.2).
