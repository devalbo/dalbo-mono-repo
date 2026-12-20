import { existsSync } from "node:fs";
import { appendFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Before, type DocString, Given, Then, When } from "quickpickle";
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
// `--root` (slice-012c, item 166) a scenario about a JSON store is tagged `@json-store`, and runs only
// in the sets with one; `@no-json-store`, only in those without. The import's others wait in the
// JSON set for the reconciliation to go through cl-rv1's sentences (msg 501).
const WITH_JSON = new Set<string>([JSONL_FS, "parity"]);

Before((world: Scenario) => {
  const json = WITH_JSON.has(setStore());
  const importing = world.info.feature.includes("dalbo facts import");
  const wanted = world.tagsMatch(["@json-store"]) === null ? null : true;
  const unwanted = world.tagsMatch(["@no-json-store"]) === null ? wanted : false;
  const skipped = unwanted === null ? importing && setStore() === JSONL_FS : json !== unwanted;
  if (skipped) world.context.skip();
  return Promise.resolve();
});

// A page under the JSON store's root, named by its path there, never the root's (Design 11):
// written, changed as a template's change would leave it, or taken away (slice-012c, part 8).
const pageOf = (world: Scenario, page: string): string => join(rootOf(world.folder), page);

Given(/^the page (\S+) holds:$/u, async (world: Scenario, page: string, text: DocString) => {
  const file = pageOf(world, page);
  if (world.hasRun) {
    expect(await readFile(file, "utf8")).toBe(`${text.toString()}\n`);
    return;
  }
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${text.toString()}\n`);
});

Given(
  /^the page (\S+) is as an older template wrote it$/u,
  async (world: Scenario, page: string) => {
    await appendFile(pageOf(world, page), "a line the template no longer writes\n");
  },
);

Given(/^the page (\S+) is gone$/u, async (world: Scenario, page: string) => {
  await rm(pageOf(world, page));
});

// A page's line after its agent's mark, an icon from the agent's name, among its others: the words
// around it are the template's (Design 7).
Then(
  /^the page (\S+) has a line ending "(.+)"$/u,
  async (world: Scenario, page: string, end: string) => {
    const lines = (await readFile(pageOf(world, page), "utf8")).split("\n");
    expect(lines.filter((line) => line.endsWith(` ${end}`))).toHaveLength(1);
  },
);

Then(/^the page (\S+) (is|isn't) there$/u, (world: Scenario, page: string, is: string) => {
  expect(existsSync(pageOf(world, page))).toBe(is === "is");
});

// cl-rv1's sentences (msg 501, contract), defined here until the reconciliation takes theirs.
Given(/^the store has been exported to (\S+\.zip)$/u, async (world: Scenario, zip: string) => {
  await world.setUp(`pnpm dalbo facts export ${zip} --author ${MAINTAINER}`);
});

When(/^(\S+\.zip) is imported into the set's store$/u, async (world: Scenario, zip: string) => {
  await world.runAsAsked(world.importing(zip));
});

Given(
  /^(\S+\.zip) has been imported into the set's store$/u,
  async (world: Scenario, zip: string) => {
    await world.setUp(world.importing(zip));
  },
);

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
