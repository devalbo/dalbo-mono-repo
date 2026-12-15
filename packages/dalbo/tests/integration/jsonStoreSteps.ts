import { existsSync } from "node:fs";
import { Before, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { FACT_TYPES } from "../../src/commands/factsCopy.ts";
import { MAINTAINER, type Scenario, setStore } from "../helpers/featureWorld.ts";
import { changed } from "../helpers/heldStores.ts";
import { loggedIn, logsOf, rootOf } from "../helpers/jsonStoreHeld.ts";

/**
 * The steps slice-003a3's scenarios add (cl-rv1's verification, W1 to W3): the JSON store at its
 * root, the trio, and a store added by hand. The root is absolute and a test's own, so a scenario
 * never writes it out (Design 11).
 */

// Not in the JSON set, each until it's settled (cl-rv1's msg 107): `facts import` builds the store
// `DALBO_STORE` names as a type and takes no root, so no JSON store, which the design leaves
// unsaid; and ALL-26, whose behaviour is the design's, words the JSON store's loss as "<root>/store
// isn't there, and dalbo-store.json names it", the others' "… isn't in …, and … says it was made".
Before((world: Scenario) => {
  const unsettled =
    world.info.feature.includes("dalbo facts import") || world.tagsMatch(["@ALL-26"]) !== null;
  if (setStore() === "json" && unsettled) world.context.skip();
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
    `pnpm dalbo init --store json --root ${rootOf(world.folder)} --author ${MAINTAINER}`,
  );
});

// Design 6, by hand: its entry, its version the others', and its id in the parity entry's list.
Given("the JSON store has been added to the config by hand", async (world: Scenario) => {
  await changed(world.folder, (config) => {
    const version = config.stores.find((entry) => entry.type === "evolu")?.version;
    const pair = config.stores.find((entry) => entry.type === "parity");
    if (version === undefined || pair === undefined) throw new Error("the config isn't the pair's");
    pair.config.stores = [...(pair.config.stores ?? []), "json"];
    config.stores = [
      ...config.stores.filter((entry) => entry !== pair),
      { id: "json", type: "json", config: { root: rootOf(world.folder) }, version },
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
