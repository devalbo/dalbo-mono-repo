import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type DataTable, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { type FilePath, filePathSchema } from "dalbo-facts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { filesUnder, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import {
  oneOf,
  reading,
  saidSchema,
  textSchema,
  wordsOf,
} from "#tests/integration/steps/reading.ts";

/**
 * slice-012c's verification, the pages on disk (C4 to C6): the JSON store's root read as files, a page
 * by its path under the root, the sliks' under `sliks/messages/` as `records` keeps them (Design 2). Run
 * where there's a JSON store, its own set and the trio's (`@store-setup:with-json`), the messages put in by
 * `facts import` (R9).
 */

/** The pages under the root before a write, the logs left out: what `only these pages changed` compares. */
const before = new WeakMap<Scenario, Pages>();
type Pages = Awaited<ReturnType<typeof filesUnder>>;

const pagesOf = async (world: Scenario): Promise<Pages> => {
  const files = await filesUnder(rootOf(world.folder));
  return Object.fromEntries(Object.entries(files).filter(([path]) => !path.startsWith("store/")));
};

/** A page a step names by its path under the root. */
const pageSchema = wordsOf([filePathSchema]);

const pagePath = (world: Scenario, page: FilePath): FilePath =>
  filePathSchema.parse(join(rootOf(world.folder), page));

Given(
  /^(\S+) is written by hand, holding:$/u,
  reading(wordsOf([filePathSchema, textSchema]), async (world, page, text) => {
    await mkdir(dirname(pagePath(world, page)), { recursive: true });
    await writeFile(pagePath(world, page), `${text}\n`);
  }),
);

Given(
  /^(\S+) is deleted$/u,
  reading(pageSchema, async (world, page) => {
    await rm(pagePath(world, page));
  }),
);

Given(
  /^a line is added to (\S+)$/u,
  reading(pageSchema, async (world, page) => {
    await writeFile(pagePath(world, page), "a line by hand\n", { flag: "a" });
  }),
);

When(
  /^I run "(.*)", noting the pages$/u,
  reading(wordsOf([commandSchema]), async (world, command) => {
    const pages = await pagesOf(world);
    before.set(world, pages);
    await world.runAsAsked(command);
  }),
);

Then("only these pages changed:", async (world: Scenario, table: DataTable) => {
  const was = before.get(world) ?? {};
  const now = await pagesOf(world);
  const changed = [...new Set([...Object.keys(was), ...Object.keys(now)])]
    .filter((path) => was[path] !== now[path])
    .toSorted();
  expect(changed).toStrictEqual(
    table
      .raw()
      .slice(1)
      .map(([page = ""]) => page)
      .toSorted(),
  );
});

Then("no page changed", async (world: Scenario) => {
  const pages = await pagesOf(world);
  expect(pages).toStrictEqual(before.get(world));
});

Then(
  /^(\S+) is as it was written by hand$/u,
  reading(pageSchema, async (world, page) => {
    const text = await readFile(pagePath(world, page), "utf8");
    expect(text).not.toContain("Rendered by dalbo");
  }),
);

Then(
  /^(\S+) is dalbo's page$/u,
  reading(pageSchema, async (world, page) => {
    const text = await readFile(pagePath(world, page), "utf8");
    expect(text).toContain("Rendered by dalbo");
    expect(text).toContain("never edited by hand");
  }),
);

Then(
  /^(\S+) is there no more$/u,
  reading(pageSchema, async (world, page) => {
    await expect(readFile(pagePath(world, page), "utf8")).rejects.toThrow(/ENOENT/u);
  }),
);

Then(
  /^(\S+) has a line with (.+)$/u,
  reading(wordsOf([filePathSchema, saidSchema]), async (world, page, words) => {
    const text = await readFile(pagePath(world, page), "utf8");
    const wanted = words.split(" and ").map((each) => each.replaceAll('"', ""));
    expect(
      text.split("\n").some((line) => wanted.every((each) => line.includes(each))),
      wanted.join(", "),
    ).toBe(true);
  }),
);

Then("every page passes the formatter", (world: Scenario) => {
  // The repo's formatter, from the package, over the root's Markdown alone: the logs aren't its.
  const checked = spawnSync("npx", ["oxfmt", "--check", join(rootOf(world.folder), "**/*.md")], {
    encoding: "utf8",
  });
  expect(checked.status, `${checked.stdout}${checked.stderr}`).toBe(0);
});

Then(
  /^it names (\S+) as (missing|stale|written)$/u,
  reading(wordsOf([filePathSchema, oneOf(["missing", "stale", "written"])]), (world, page, as) => {
    expect(`${world.ran.stdout}${world.ran.stderr}`).toContain(`  ${page}: ${as}`);
  }),
);

// `it refuses, <CODE>` is `sliks/sliksSteps.ts`'s, with `naming` or without (G1).

// R9: a trio's JSON store behind the other two, its logs gone, for `facts copy` to fill.
Given("the JSON store's logs have been lost", async (world: Scenario) => {
  await rm(join(rootOf(world.folder), "store"), { recursive: true, force: true });
});
