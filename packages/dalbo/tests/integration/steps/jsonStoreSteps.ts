import { existsSync } from "node:fs";
import { appendFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { type FilePath, filePathSchema, JSONL_FS } from "dalbo-facts";
import { MAINTAINER, type Scenario } from "#tests/helpers/featureWorld.ts";
import {
  factTypeSchema,
  isSchema,
  manySchema,
  reading,
  saidSchema,
  textSchema,
  wordsOf,
} from "./reading.ts";
import { changed } from "#tests/helpers/heldStores.ts";
import { loggedIn, logsOf, rootOf } from "#tests/helpers/jsonStoreHeld.ts";

/**
 * The steps slice-003a3's scenarios add (cl-rv1's verification, W1 to W3): the JSON store at its
 * root, the trio, and a store added by hand. The root is absolute and a test's own, so a scenario
 * never writes it out (Design 11).
 */

// A page under the JSON store's root, named by its path there, never the root's (Design 11):
// written, changed as a template's change would leave it, or taken away (slice-012c, part 8).
const pageOf = (world: Scenario, page: FilePath): FilePath =>
  filePathSchema.parse(join(rootOf(world.folder), page));

Given(
  /^the page (\S+) holds:$/u,
  reading(wordsOf([filePathSchema, textSchema]), async (world, page, text) => {
    const file = pageOf(world, page);
    if (world.hasRun) {
      const held = await readFile(file, "utf8");
      expect(held).toBe(`${text}\n`);
      return;
    }
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, `${text}\n`);
  }),
);

Given(
  /^the page (\S+) is as an older template wrote it$/u,
  reading(wordsOf([filePathSchema]), async (world, page) => {
    await appendFile(pageOf(world, page), "a line the template no longer writes\n");
  }),
);

Given(
  /^the page (\S+) is gone$/u,
  reading(wordsOf([filePathSchema]), async (world, page) => {
    await rm(pageOf(world, page));
  }),
);

// A page's line after its agent's mark, an icon from the agent's name, among its others: the words
// around it are the template's (Design 7).
Then(
  /^the page (\S+) has a line ending "(.+)"$/u,
  reading(wordsOf([filePathSchema, saidSchema]), async (world, page, end) => {
    const text = await readFile(pageOf(world, page), "utf8");
    expect(text.split("\n").filter((line) => line.endsWith(` ${end}`))).toHaveLength(1);
  }),
);

Then(
  /^the page (\S+) (is|isn't) there$/u,
  reading(wordsOf([filePathSchema, isSchema]), (world, page, is) => {
    expect(existsSync(pageOf(world, page))).toBe(is === "is");
  }),
);

// cl-rv1's sentences for an export and its import are theirs, in `sliks/exportSteps.ts` (msg 501;
// the reconciliation took them, planning 1.2).
Given(
  /^(\S+\.zip) has been imported into the set's store$/u,
  reading(wordsOf([filePathSchema]), async (world, zip) => {
    await world.setUp(world.importing(zip));
  }),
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

Then(
  /^the JSON store holds (\d+) (\w+) facts$/u,
  reading(wordsOf([manySchema, factTypeSchema]), async (world, count, kind) => {
    expect(existsSync(logsOf(world.folder)), "the JSON store is there").toBe(true);
    const logged = await loggedIn(world.folder);
    expect(logged.filter(({ fact }) => fact.type === kind)).toHaveLength(count);
  }),
);

// slice-012c, Design 7, A: the JSON store's claim before slice-012c, and after, is set and read by
// cl-rv1's sentences, in `sliks/migrateSteps.ts` (msg 485; the reconciliation took them).
