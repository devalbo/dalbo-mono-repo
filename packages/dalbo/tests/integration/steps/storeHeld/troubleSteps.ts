import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { ShownWords } from "dalbo-brands";
import type { Agent, CommandName } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import {
  type Report,
  reportSchema,
  TEST_LIMIT_NAMED_BY,
  type Trouble,
} from "#src/recording/trouble/trouble.contract.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { stoppedBy } from "./namedSteps.ts";

/** The reports real dalbos leave of what went wrong (slice-033d). */

const readReport = (file: ReturnType<typeof join>): Report => {
  const text = readFileSync(file, "utf8");
  return reportSchema.parse(JSON.parse(text));
};

/** Each report the scenario's dalbos have left, by its file's name. */
const reportsOf = (world: Scenario): ReadonlyMap<ReturnType<typeof basename>, Report> => {
  const folder = join(storeOf(world.folder), "trouble");
  const files = existsSync(folder) ? readdirSync(folder) : [];
  const whole = files.filter((name) => name.endsWith(".json"));
  return new Map(whole.map((name) => [name, readReport(join(folder, name))]));
};

/** The report the command's last line on stderr names. */
const lastNamed = (world: Scenario): Report | undefined => {
  const last = world.ran.stderr.trimEnd().split("\n").at(-1) ?? "";
  expect(last).toMatch(/^dalbo: trouble: .+\.json$/u);
  return reportsOf(world).get(basename(last));
};

/** What `who` has reported of `command`. */
const reportBy = (world: Scenario, who: Agent, command: CommandName): Report | undefined =>
  [...reportsOf(world).values()].find(
    (report) => report.clanker === who && report.command === command,
  );

Given(/^dalbo reports what takes more than (?<ms>\d+) ms$/u, (world: Scenario, ms: ShownWords) => {
  world.setForCommands(TEST_LIMIT_NAMED_BY, ms);
});

When(
  /^I run "(?<command>.*)", and what it waits for never comes$/u,
  async (world: Scenario, command: ShownWords) => {
    const { vars } = stoppedBy(world, "never");
    await world.runAsAsked(`${vars} ${command}`);
  },
);

Then("no report is left", (world: Scenario) => {
  expect(reportsOf(world).size).toBe(0);
});

Then(
  /^its last line on stderr names a report of (?<command>.+), (?<kind>[a-z-]+)$/u,
  (world: Scenario, command: CommandName, kind: Trouble["is"]) => {
    const report = lastNamed(world);
    expect(report).toMatchObject({ command });
    expect(report?.troubles).toContainEqual(expect.objectContaining({ is: kind }));
  },
);

Then(
  /^that report has (?<who>\S+)'s (?<command>.+) seen with the lock$/u,
  (world: Scenario, who: Agent, command: CommandName) => {
    const seen = lastNamed(world)?.waits.flatMap((wait) => wait.seen);
    expect(seen?.map(({ holder }) => holder)).toMatchObject([{ clanker: who, command }]);
  },
);

Then(/^that report's fault is over a (?<kind>\w+)$/u, (world: Scenario, kind: ShownWords) => {
  expect(lastNamed(world)?.troubles).toMatchObject([{ is: "store-fault", row: { type: kind } }]);
});

Then(
  /^that report's fault is (?<code>[A-Z_]+), over (?:no row|a (?<kind>\w+)), said on that line too as "(?<said>.+)"$/u,
  (world: Scenario, code: ShownWords, kind: ShownWords | null, said: ShownWords) => {
    const [store] = said.split(": ");
    const report = lastNamed(world);
    const [fault, ...more] = report?.troubles ?? [];
    expect(more).toStrictEqual([]);
    expect(fault).toMatchObject({
      is: "store-fault",
      code,
      stores: [store],
    });
    expect(report?.inWords?.slice(0, said.length + 2)).toBe(`${said}. `);
    expect(fault).toHaveProperty(kind === null ? "row" : "row.type", kind);
    expect(world.ran.stderr).toContain(`: ${said}: `);
  },
);

Then("that line says whether it was at work or waiting", (world: Scenario) => {
  expect(world.ran.stderr.trimEnd()).toMatch(/; mostly (?:at work|waiting|kept waiting)\b[^\n]*$/u);
  expect(lastNamed(world)?.worked?.processorMs).toBeGreaterThan(0);
});

Then(
  /^that report has the pages' lock go on (?<parts>.+)$/u,
  (world: Scenario, parts: ShownWords) => {
    const holds = lastNamed(world)?.holds.filter(({ lock }) => lock === "pages");
    const steps = holds?.flatMap((hold) => hold.steps.map(({ step }) => step));
    expect(steps).toStrictEqual(expect.arrayContaining(parts.split(", ")));
  },
);

Then("that report says it hadn't ended", (world: Scenario) => {
  expect(lastNamed(world)?.ended).toBe(false);
});

Then(
  /^(?<who>\S+)'s (?<command>.+) is reported as not ended$/u,
  async (world: Scenario, who: Agent, command: CommandName) => {
    await expect.poll(() => reportBy(world, who, command)?.ended, { timeout: 30_000 }).toBe(false);
  },
);

Then(
  /^(?<who>\S+)'s (?<command>.+) is reported as ended, (?<kind>[a-z-]+)$/u,
  (world: Scenario, who: Agent, command: CommandName, kind: Trouble["is"]) => {
    const report = reportBy(world, who, command);
    expect(report?.ended).toBe(true);
    expect(report?.troubles).toContainEqual(expect.objectContaining({ is: kind }));
  },
);

Then("the hold it reports is the one that was seen by whoever waited", (world: Scenario) => {
  const reports = [...reportsOf(world).values()];
  const held = reports.flatMap(({ process, holds }) =>
    holds.map(({ since }) => ({ process, since })),
  );
  const seen = reports.flatMap(({ waits }) => waits.flatMap((wait) => wait.seen));
  expect(seen).toHaveLength(1);
  for (const { holder } of seen) {
    expect(held).toContainEqual({ process: holder.process, since: holder.since });
  }
});

Then(/^no report has "(?<words>.+)" in it$/u, (world: Scenario, words: ShownWords) => {
  expect(reportsOf(world).size).toBeGreaterThan(0);
  expect(JSON.stringify([...reportsOf(world)])).not.toContain(words);
});
