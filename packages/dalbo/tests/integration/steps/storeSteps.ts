import { FACT_TYPES } from "../../../src/commands/factsCopy.ts";
import { Before, Given, Then } from "quickpickle";
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { expect } from "vitest";
import { z } from "zod";
import { Scenario, setStore } from "../../helpers/featureWorld.ts";
import { withoutCommandsRan } from "../../helpers/scenarioOutput.ts";
import { logsOf } from "../../helpers/jsonStoreHeld.ts";
import { storeOf } from "../../helpers/realDalbo.ts";
import { JSONL_FS } from "../../../src/facts/storeWhere.ts";

/**
 * The features' steps about the store (slice-003a1, Design 1, implementation, chosen 8): the set's
 * store, dalbo's own default, and what each store holds, read by the set. Beside steps.ts, which
 * holds the rest.
 */

// A scenario about the pair, or one store alone, in the parity set only (slice-003a1, chosen 8),
// and set up there as the pair, the trio being the set's other scenarios' (slice-003a3).
Before((world: Scenario) => {
  if (world.tagsMatch(["@parity"]) === null) return Promise.resolve();
  if (setStore() === "parity") world.aboutThePair();
  else world.context.skip();
  return Promise.resolve();
});

// Every feature's Background (the Gherkin style guide's rule 8): the set's store named, the
// scenario's store folder empty, then set up by `init --store` with the set's store (slice-003a2c).
Given("the store is the set's", async (world: Scenario) => {
  const folder = storeOf(world.folder);
  expect(existsSync(folder) ? await readdir(folder) : []).toEqual([]);
  expect(existsSync(logsOf(world.folder))).toBe(false);
  await world.setUp(`pnpm dalbo init ${world.initStore()} --author devalbo`);
});

// dalbo's own default, not the set's (G3): DALBO_STORE passed empty, which dalbo reads as unset.
Given("DALBO_STORE is unset", (world: Scenario) => {
  world.unsetStore();
});

const factTypeSchema = z.enum(FACT_TYPES);

/**
 * How many facts of `type` SQLite, Evolu (every author's database together) or the JSON store (its
 * logs, every line read) holds.
 */
const heldIn = async (
  world: Scenario,
  where: "sqlite" | "evolu" | typeof JSONL_FS,
  type: string,
): Promise<number> =>
  z.number().parse((await world.storeCounts())[`${where} ${factTypeSchema.parse(type)}`] ?? 0);

// The set's stores hold N, and any other none: SQLite N and the others 0 in the SQLite set; all
// three N in parity, the trio (cl-rv1's W1 on slice-002a3: "the store" said which; slice-003a3, H3).
Then(
  /^the stores hold (\d+) (\w+) facts$/u,
  async (world: Scenario, count: string, type: string) => {
    const stores = ["sqlite", "evolu", JSONL_FS] as const;
    // One at a time: Evolu's open changes the folder the process is in, and back.
    const held: Record<string, number> = {};
    for (const each of stores) held[each] = await heldIn(world, each, type);
    expect(held).toEqual(
      Object.fromEntries(stores.map((each) => [each, world.holds(each) ? Number(count) : 0])),
    );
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

// A refusal by its code (slice-012c, cl-albo1 msg 514): exit 2, its first line `dalbo: <CODE>: …`,
// and, given `naming`, the thing it names among its words; the rest of its words the command's.
// Quickpickle gives an absent group as null.
Then(
  /^it refuses, ([A-Z_]+)(?:, naming (.+))?$/u,
  (world: Scenario, code: string, thing: string | null) => {
    const [first = ""] = withoutCommandsRan(world.ran.stdout).split("\n");
    expect({ code: world.ran.code, first: first.startsWith(`dalbo: ${code}: `) }).toEqual({
      code: 2,
      first: true,
    });
    if (thing !== null) expect(world.ran.stdout).toContain(thing);
  },
);

// A line the command printed on stdout, whole, after `dalbo: ` where it has one (slice-012c,
// cl-albo1 msg 521): among its others, the rest the command's.
Then(/^it says "(.+)"$/u, (world: Scenario, line: string) => {
  const lines = withoutCommandsRan(world.ran.stdout).split("\n");
  expect(lines.filter((one) => one === line || one === `dalbo: ${line}`)).not.toEqual([]);
});
