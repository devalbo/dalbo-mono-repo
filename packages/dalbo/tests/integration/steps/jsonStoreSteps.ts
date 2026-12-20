import { existsSync } from "node:fs";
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

// `facts import`'s scenarios weren't in the JSON set, as it took no root (cl-albo1's msg 317); with
// `--root` (slice-012c, item 166), those tagged `@json-import` are, and run only in the sets with a
// JSON store; the rest wait for the reconciliation to go through cl-rv1's sentences (msg 501).
Before((world: Scenario) => {
  const json = world.tagsMatch(["@json-import"]) !== null;
  const importing = world.info.feature.includes("dalbo facts import");
  if (
    json ? setStore() !== JSONL_FS && setStore() !== "parity" : importing && setStore() === JSONL_FS
  ) {
    world.context.skip();
  }
  return Promise.resolve();
});

// cl-rv1's sentences (msg 501, contract), defined here until the reconciliation takes theirs.
Given(/^the store has been exported to (\S+\.zip)$/u, async (world: Scenario, zip: string) => {
  await world.setUp(`pnpm dalbo facts export ${zip} --author ${MAINTAINER}`);
});

When(/^(\S+\.zip) is imported into the set's store$/u, async (world: Scenario, zip: string) => {
  await world.runAsAsked(world.importing(zip));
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

// slice-012c, Design 7, A: the JSON store as a dalbo before slice-012c left it, its claim the sixth
// migration's. The sentences are cl-rv1's (msg 485, contract), defined here until the reconciliation
// takes theirs.
const BEFORE_012C = VERSION_2.at(-1);

Given("the JSON store claims the version before slice-012c's", async (world: Scenario) => {
  await changed(world.folder, (config) => {
    for (const entry of config.stores) {
      if (entry.type === JSONL_FS) Object.assign(entry, { version: { ...BEFORE_012C } });
    }
  });
});

Then(
  /^the JSON store (still claims the version|claims a version newer than the one) before slice-012c's$/u,
  async (world: Scenario, claim: string) => {
    const json = (await configOf(world.folder)).stores.find((entry) => entry.type === JSONL_FS);
    const before = json?.version?.name === BEFORE_012C?.name;
    expect(before).toBe(claim === "still claims the version");
  },
);
