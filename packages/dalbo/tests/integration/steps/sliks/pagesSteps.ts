import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Before, type DataTable, type DocString, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { type Scenario, setStore } from "../../../helpers/featureWorld.ts";
import { filesUnder, rootOf } from "../../../helpers/jsonStoreHeld.ts";

/**
 * slice-012c's verification, the pages on disk (C4 to C6): the JSON store's root read as files, a page
 * by its path under the root, the sliks' under `sliks/messages/` as `records` keeps them (Design 2). Run
 * where there's a JSON store, its own set and the trio's (`@json-pages`), the messages put in by
 * `facts import` (R9).
 */

// The trio alone (slice-012c, R8's 22 and R9): the paired set, whose scenarios are the trio's but `@parity`'s.
Before((world: Scenario) => {
  if (world.tagsMatch(["@trio"]) !== null && setStore() !== "parity") world.context.skip();
  return Promise.resolve();
});

Before((world: Scenario) => {
  if (
    world.tagsMatch(["@json-pages", "@json-store"]) !== null &&
    !["jsonl-fs", "parity"].includes(setStore())
  ) {
    world.context.skip();
  }
  return Promise.resolve();
});

// A store with no JSON store (cl-albo1 msg 511): SQLite's set and Evolu's, the others holding one.
Before((world: Scenario) => {
  if (world.tagsMatch(["@no-json-store"]) !== null && !["sqlite", "evolu"].includes(setStore())) {
    world.context.skip();
  }
  return Promise.resolve();
});

/** The pages under the root before a write, the logs left out: what `only these pages changed` compares. */
const before = new WeakMap<Scenario, Readonly<Record<string, string>>>();

const pagesOf = async (world: Scenario): Promise<Readonly<Record<string, string>>> =>
  Object.fromEntries(
    Object.entries(await filesUnder(rootOf(world.folder))).filter(
      ([path]) => !path.startsWith("store/"),
    ),
  );

const pagePath = (world: Scenario, page: string): string => join(rootOf(world.folder), page);

Given(
  /^(\S+) is written by hand, holding:$/u,
  async (world: Scenario, page: string, text: DocString) => {
    await mkdir(dirname(pagePath(world, page)), { recursive: true });
    await writeFile(pagePath(world, page), `${text.toString()}\n`);
  },
);

Given(/^(\S+) is deleted$/u, async (world: Scenario, page: string) => {
  await rm(pagePath(world, page));
});

Given(/^a line is added to (\S+)$/u, async (world: Scenario, page: string) => {
  await writeFile(pagePath(world, page), "a line by hand\n", { flag: "a" });
});

When(/^I run "(.*)", noting the pages$/u, async (world: Scenario, command: string) => {
  before.set(world, await pagesOf(world));
  await world.runAsAsked(command);
});

Then("only these pages changed:", async (world: Scenario, table: DataTable) => {
  const was = before.get(world) ?? {};
  const now = await pagesOf(world);
  const changed = [...new Set([...Object.keys(was), ...Object.keys(now)])]
    .filter((path) => was[path] !== now[path])
    .toSorted();
  expect(changed).toEqual(
    table
      .raw()
      .slice(1)
      .map(([page = ""]) => page)
      .toSorted(),
  );
});

Then("no page changed", async (world: Scenario) => {
  expect(await pagesOf(world)).toEqual(before.get(world));
});

Then(/^(\S+) is as it was written by hand$/u, async (world: Scenario, page: string) => {
  expect(await readFile(pagePath(world, page), "utf8")).not.toContain("Rendered by dalbo");
});

Then(/^(\S+) is dalbo's page$/u, async (world: Scenario, page: string) => {
  const text = await readFile(pagePath(world, page), "utf8");
  expect(text).toContain("Rendered by dalbo");
  expect(text).toContain("never edited by hand");
});

Then(/^(\S+) is there no more$/u, async (world: Scenario, page: string) => {
  await expect(readFile(pagePath(world, page), "utf8")).rejects.toThrow(/ENOENT/u);
});

Then(/^(\S+) has a line with (.+)$/u, async (world: Scenario, page: string, words: string) => {
  const lines = (await readFile(pagePath(world, page), "utf8")).split("\n");
  const wanted = words.split(" and ").map((each) => each.replaceAll('"', ""));
  expect(
    lines.some((line) => wanted.every((each) => line.includes(each))),
    wanted.join(", "),
  ).toBe(true);
});

Then("every page passes the formatter", (world: Scenario) => {
  // The repo's formatter, from the package, over the root's Markdown alone: the logs aren't its.
  const checked = spawnSync("npx", ["oxfmt", "--check", join(rootOf(world.folder), "**/*.md")], {
    encoding: "utf8",
  });
  expect(checked.status, `${checked.stdout}${checked.stderr}`).toBe(0);
});

Then(
  /^it names (\S+) as (missing|stale|written)$/u,
  (world: Scenario, page: string, as: string) => {
    expect(`${world.ran.stdout}${world.ran.stderr}`).toContain(`  ${page}: ${as}`);
  },
);

// A refusal that names nothing but itself, `pages render`'s with no JSON store (cl-albo1 msg 511).
Then(/^it refuses, (\S+)$/u, (world: Scenario, code: string) => {
  expect(`${world.ran.stdout}${world.ran.stderr}`).toContain(code);
});

// R9: a trio's JSON store behind the other two, its logs gone, for `facts copy` to fill.
Given("the JSON store's logs have been lost", async (world: Scenario) => {
  await rm(join(rootOf(world.folder), "store"), { recursive: true, force: true });
});
