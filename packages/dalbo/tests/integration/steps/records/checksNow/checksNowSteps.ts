import { mkdir, readdir } from "node:fs/promises";
import { join } from "node:path";
import { counted, freeText, type Inferred } from "dalbo-brands";
import { type Agent, type FilePath, filePathSchema } from "dalbo-facts";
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
interface Computer {
  readonly checks: ChecksOnDisk;
  run: RunRow | null;
}
const computers = new WeakMap<Scenario, Computer>();

const homeOf = (world: Scenario): FilePath => world.path("home");
const computerOf = (world: Scenario): Computer => {
  const known = computers.get(world);
  if (known !== undefined) return known;
  world.setForCommands("HOME", homeOf(world));
  const computer = { checks: checksOnDisk(homeOf(world)), run: null };
  computers.set(world, computer);
  return computer;
};
After((world: Scenario) => {
  computers.get(world)?.checks.killsAll();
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
  const computer = computerOf(world);
  computer.run = computer.checks.startsRun(given);
};
const startsSuite = (world: Scenario, name: Word, given: SuiteGiven) => {
  const { checks, run } = computerOf(world);
  if (run === null) throw new Error("no check has been started for that suite");
  checks.startsSuite(run, { ...named(name), ...given });
};
const waits = { startedAt: null, had: null };

Given(/^this computer lets (\d+) workers run at once$/u, (world: Scenario, most: Word) => {
  computerOf(world).checks.letsRun(manyOf(most));
});

Given(
  /^(?:at (\d\d:\d\d) )?(\S+) started "([^"]+)" on (slice-\S+?)(?:, for "(.*)")?$/u,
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
  /^(?:at (\d\d:\d\d) )?(\S+) started "([^"]+)" on the branch (\S+), in the folder (\S+)$/u,
  (world: Scenario, hour: Word | null, who: Agent, command: Word, branch: Word, folder: Word) => {
    starts(world, { who, command, branch, folder: folderOf(folder), since: at(hour) });
  },
);

Given(/^its suite (\S+) has (\d+) workers$/u, (world: Scenario, name: Word, many: Word) => {
  startsSuite(world, name, { had: manyOf(many) });
});

Given(
  /^its suite (\S+) (?:is waiting|has been waiting since (\d\d:\d\d))$/u,
  (world: Scenario, name: Word, hour: Word | null) => {
    startsSuite(world, name, { ...waits, askedAt: at(hour) });
  },
);

Given(
  /^at (\d\d:\d\d) (\S+) started the suite (\S+) by itself, in the folder (\S+), and it has (\d+) workers$/u,
  (world: Scenario, hour: Word, who: Agent, name: Word, folder: Word, many: Word) => {
    computerOf(world).checks.startsAlone(
      { who, command: "vitest", folder: folderOf(folder), since: at(hour) },
      { ...named(name), had: manyOf(many), askedAt: at(hour) },
    );
  },
);

Given(/^that check and its suite are killed$/u, (world: Scenario) => {
  computerOf(world).checks.killsAll();
});

Given(/^a check of (slice-\S+) that has ended$/u, (world: Scenario, slice: Word) => {
  const { checks } = computerOf(world);
  checks.endsRun(checks.startsRun({ branch: branchOf(slice), folder: folderOf(slice) }));
});

Given(/^a newer dalbo has closed the record to those before format 2$/u, (world: Scenario) => {
  starts(world, {});
  computerOf(world).checks.closesToOlder();
});

Given(/^a row of the record's suites that has no package$/u, (world: Scenario) => {
  starts(world, {});
  startsSuite(world, wordSchema.parse("dalbo:unit"), {});
  computerOf(world).checks.spoilsSuites();
});

Given(/^a home folder with nothing in it$/u, async (world: Scenario) => {
  computerOf(world);
  await mkdir(homeOf(world));
});

When(/^at (\d\d:\d\d) I run "(.*)"$/u, async (world: Scenario, hour: Word, line: Word) => {
  await world.runAsAsked(`TEST_DALBO_NOW=${at(hour)} ${line}`);
});

Then(/^the home folder still has nothing in it$/u, async (world: Scenario) => {
  expect(await readdir(filePathSchema.parse(join(homeOf(world))))).toStrictEqual([]);
});
