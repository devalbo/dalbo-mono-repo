import { freeText, type Inferred } from "dalbo-brands";
import type { Agent } from "dalbo-facts";
import { Given, When } from "quickpickle";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";

/** A command run as an agent at a time the scenario gives (slice-046c), so what says how long ago is the same on any machine. */

const hourSchema = freeText("an hour and minute, as 09:48");
const daySchema = freeText("a day, as 2026-12-17");
const lineSchema = freeText("a command as it's typed");
type Hour = Inferred<typeof hourSchema>;
type Day = Inferred<typeof daySchema>;
type Line = Inferred<typeof lineSchema>;

const THE_DAY = daySchema.parse("2026-12-24");

const lineAt = (hour: Hour, day: Day | null, agent: Agent, line: Line) =>
  `TEST_DALBO_NOW=${z.iso.datetime().parse(`${day ?? THE_DAY}T${hour}:00.000Z`)} DALBO_AUTHOR=${agent} DALBO_CLANKER=${agent} ${line}`;

Given(
  /^at (\d\d:\d\d)(?: on (\d{4}-\d\d-\d\d))? (\S+) ran "(.*)"$/u,
  async (world: Scenario, hour: Hour, day: Day | null, agent: Agent, line: Line) => {
    await world.setUp(lineAt(hour, day, agent, line));
  },
);

When(
  /^at (\d\d:\d\d) (\S+) runs "(.*)"$/u,
  async (world: Scenario, hour: Hour, agent: Agent, line: Line) => {
    await world.runAsAsked(lineAt(hour, null, agent, line));
  },
);
