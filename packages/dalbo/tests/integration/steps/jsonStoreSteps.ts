import { existsSync } from "node:fs";
import { appendFile } from "node:fs/promises";
import { join } from "node:path";
import { Before, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { FACT_TYPES } from "../../../src/commands/factsCopy.ts";
import { MAINTAINER, type Scenario, setStore } from "../../helpers/featureWorld.ts";
import { changed, configOf } from "../../helpers/heldStores.ts";
import { VERSION_2 } from "../../helpers/storeConfigs.ts";
import { loggedIn, logsOf, rootOf } from "../../helpers/jsonStoreHeld.ts";
import { JSONL_FS } from "../../../src/facts/storeWhere.ts";

/**
 * The steps slice-003a3's scenarios add (cl-rv1's verification, W1 to W3): the JSON store at its
 * root, the trio, and a store added by hand. The root is absolute and a test's own, so a scenario
 * never writes it out (Design 11).
 */

// `facts import`'s scenarios aren't in the JSON set: it builds the store `DALBO_STORE` names as a
// type, SQLite, Evolu or the pair, and takes no root, so no JSON store; that's backlog item 98, not
// slice-003a3's (cl-albo1's msg 317).
Before((world: Scenario) => {
  if (setStore() === JSONL_FS && world.info.feature.includes("dalbo facts import")) {
    world.context.skip();
  }
  return Promise.resolve();
});

Given("the trio has been set up", async (world: Scenario) => {
  world.aboutThePair(false);
  await world.setUp(
    `pnpm dalbo init --store trio --root ${rootOf(world.folder)} --author ${MAINTAINER}`,
  );
});

When("I run init for a JSON store at its root", async (world: Scenario) => {
  await world.runAsAsked(
    `pnpm dalbo init --store jsonl-fs --root ${rootOf(world.folder)} --author ${MAINTAINER}`,
  );
});

// Design 6, by hand: its entry, its version the others', and its id in the parity entry's list.
Given("the JSON store has been added to the config by hand", async (world: Scenario) => {
  await changed(world.folder, (config) => {
    const version = config.stores.find((entry) => entry.type === "evolu")?.version;
    const pair = config.stores.find((entry) => entry.type === "parity");
    if (version === undefined || pair === undefined) throw new Error("the config isn't the pair's");
    pair.config.stores = [...(pair.config.stores ?? []), JSONL_FS];
    config.stores = [
      ...config.stores.filter((entry) => entry !== pair),
      { id: JSONL_FS, type: JSONL_FS, config: { root: rootOf(world.folder) }, version },
      pair,
    ];
  });
});

const factTypeSchema = z.enum(FACT_TYPES);

Then(
  /^the JSON store holds (\d+) (\w+) facts$/u,
  async (world: Scenario, count: string, type: string) => {
    expect(existsSync(logsOf(world.folder)), "the JSON store is there").toBe(true);
    const kind = factTypeSchema.parse(type);
    const held = (await loggedIn(world.folder)).filter(({ fact }) => fact.type === kind);
    expect(held).toHaveLength(Number(count));
  },
);

// slice-012c, Design 7, A: the JSON store as a dalbo a migration behind left it, its claim the
// sixth migration's; and a row of a kind this dalbo no longer has, `slikAnswers`, in its first log.
Given("the JSON store's claim is a migration behind", async (world: Scenario) => {
  await changed(world.folder, (config) => {
    for (const entry of config.stores) {
      if (entry.type === JSONL_FS) Object.assign(entry, { version: { ...VERSION_2.at(-1) } });
    }
  });
});

Given("the JSON store's first log holds a slikAnswers row", async (world: Scenario) => {
  const [first] = await loggedIn(world.folder);
  if (first === undefined) throw new Error("the JSON store holds no log");
  const line = JSON.stringify({ ...first.fact, type: "slikAnswers" });
  await appendFile(join(logsOf(world.folder), first.log), `${line}\n`);
});

Then(
  /^the JSON store's claim is (still|no longer) a migration behind$/u,
  async (world: Scenario, still: string) => {
    const json = (await configOf(world.folder)).stores.find((entry) => entry.type === JSONL_FS);
    expect(json?.version?.name === VERSION_2.at(-1)?.name).toBe(still === "still");
  },
);
