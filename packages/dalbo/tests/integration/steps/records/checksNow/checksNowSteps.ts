import { mkdir, readdir } from "node:fs/promises";
import { counted, freeText, type Inferred } from "dalbo-brands";
import { type Agent, type FilePath } from "dalbo-facts";
import { type ChecksOnDisk, checksOnDisk } from "dalbo-shared-dalbo-folder/shared-test";
import { After, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";

/** What's running on the computer a scenario is on (slice-046f1): a home of its own, its record made as those who run checks make it. */

const wordSchema = freeText("a word of a step: a slice, a branch, a folder, a time or a command");
type Word = Inferred<typeof wordSchema>;
const manySchema = counted("workers", z.number().int().nonnegative());
const manyOf = (words: Word) => manySchema.parse(Number(words));

type RunRow = ReturnType<ChecksOnDisk["startsRun"]>;
const computers = new WeakMap<Scenario, ChecksOnDisk>();
/** The check each scenario started last: whose `its suite` is. */
const started = new WeakMap<Scenario, RunRow>();

const homeOf = (world: Scenario): FilePath => world.path("home");
const checksOf = (world: Scenario): ChecksOnDisk => {
  const known = computers.get(world);
  if (known !== undefined) return known;
  world.setForCommands("HOME", homeOf(world));
  const checks = checksOnDisk(homeOf(world));
  computers.set(world, checks);
  return checks;
};
After((world: Scenario) => {
  computers.get(world)?.killsAll();
  return Promise.resolve();
});

const DEFAULT_HOUR = wordSchema.parse("09:30");
const at = (hour: Word | null) => `2026-12-24T${hour ?? DEFAULT_HOUR}:00.000Z`;
const branchOf = (slice: Word) => `${slice}-some-work`;
const folderOf = (name: Word) => `/repos/${name}`;

type RunGiven = Parameters<ChecksOnDisk["startsRun"]>[0];
type SuiteGiven = Parameters<ChecksOnDisk["startsSuite"]>[1];

/** `dalbo:unit`, as its two columns. */
const named = (name: Word): SuiteGiven => {
  const [its = "", tests = ""] = name.split(":");
  return { package: its, tests };
};
const starts = (world: Scenario, given: RunGiven) => {
  started.set(world, checksOf(world).startsRun(given));
};
const startsSuite = (world: Scenario, name: Word, given: SuiteGiven) => {
  const run = started.get(world);
  if (run === undefined) throw new Error("no check has been started for that suite");
  checksOf(world).startsSuite(run, { ...named(name), ...given });
};
const waits = { startedAt: null, had: null };

Given(/^this computer lets (?<said1>\d+) workers run at once$/u, (world: Scenario, most: Word) => {
  checksOf(world).letsRun(manyOf(most));
});

Given(
  /^(?:at (?<said1>\d\d:\d\d) )?(?<said2>\S+) started "(?<said3>[^"]+)" on (?<said4>slice-\S+?)(?:, for "(?<said5>.*)")?$/u,
  (
    world: Scenario,
    hour: Word | null,
    who: Agent,
    command: Word,
    slice: Word,
    why: Word | null,
  ) => {
    starts(world, {
      who,
      command,
      purpose: why ?? null,
      branch: branchOf(slice),
      folder: folderOf(slice),
      since: at(hour),
    });
  },
);

Given(
  /^(?:at (?<said1>\d\d:\d\d) )?(?<said2>\S+) started "(?<said3>[^"]+)" on the branch (?<said4>\S+), in the folder (?<said5>\S+)$/u,
  (world: Scenario, hour: Word | null, who: Agent, command: Word, branch: Word, folder: Word) => {
    starts(world, { who, command, branch, folder: folderOf(folder), since: at(hour) });
  },
);

Given(
  /^its suite (?<said1>\S+) has (?<said2>\d+) workers$/u,
  (world: Scenario, name: Word, many: Word) => {
    startsSuite(world, name, { had: manyOf(many) });
  },
);

Given(
  /^its suite (?<said1>\S+) (?:is waiting|has been waiting since (?<said2>\d\d:\d\d))$/u,
  (world: Scenario, name: Word, hour: Word | null) => {
    startsSuite(world, name, { ...waits, askedAt: at(hour) });
  },
);

Given(
  /^at (?<said1>\d\d:\d\d) (?<said2>\S+) started the suite (?<said3>\S+) by itself, in the folder (?<said4>\S+), and it has (?<said5>\d+) workers$/u,
  (world: Scenario, hour: Word, who: Agent, name: Word, folder: Word, many: Word) => {
    checksOf(world).startsAlone(
      { who, command: "vitest", folder: folderOf(folder), since: at(hour) },
      { ...named(name), had: manyOf(many), askedAt: at(hour) },
    );
  },
);

Given(/^that check and its suite are killed$/u, (world: Scenario) => {
  checksOf(world).killsAll();
});

Given(/^a check of (?<said1>slice-\S+) that has ended$/u, (world: Scenario, slice: Word) => {
  const checks = checksOf(world);
  checks.endsRun(checks.startsRun({ branch: branchOf(slice), folder: folderOf(slice) }));
});

Given(/^a newer dalbo has closed the record to those before format 2$/u, (world: Scenario) => {
  starts(world, {});
  checksOf(world).closesToOlder();
});

Given(/^a row of the record's suites that has no package$/u, (world: Scenario) => {
  starts(world, {});
  startsSuite(world, wordSchema.parse("dalbo:unit"), {});
  checksOf(world).spoilsSuites();
});

Given(/^a home folder with nothing in it$/u, async (world: Scenario) => {
  checksOf(world);
  await mkdir(homeOf(world));
});

When(
  /^at (?<said1>\d\d:\d\d) I run "(?<said2>.*)"$/u,
  async (world: Scenario, hour: Word, line: Word) => {
    await world.runAsAsked(`TEST_DALBO_NOW=${at(hour)} ${line}`);
  },
);

Then(/^the home folder still has nothing in it$/u, async (world: Scenario) => {
  const files = readdir(homeOf(world));
  await expect(files).resolves.toStrictEqual([]);
});
