import { type DocString, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { exported, type Row } from "./exportSteps.ts";

/**
 * slice-012d's verification: commands run as an agent, as a clanker runs them (the contract's `When <agent> runs
 * "<command>"`): `DALBO_AUTHOR` and `DALBO_CLANKER` both that agent's. And what a message is, read from the store's own
 * export: its labels and relations, by `<writer>/<n>`.
 */

/** The line run as `agent`, its own two variables before it. */
const asAgent = (agent: string, command: string): string =>
  `DALBO_AUTHOR=${agent} DALBO_CLANKER=${agent} ${command}`;

When(/^(\S+) runs "(.*)"$/u, async (world: Scenario, agent: string, command: string) => {
  await world.runAsAsked(asAgent(agent, command));
});

When(/^(\S+) runs:$/u, async (world: Scenario, agent: string, command: DocString) => {
  await world.runAsAsked(asAgent(agent, command.toString().trim()));
});

// The set-up form, as the contract's `When` (cl-rv1 msg 245): it exits 0, or the scenario stops there.
Given(/^(\S+) has run "(.*)"$/u, async (world: Scenario, agent: string, command: string) => {
  await world.setUp(asAgent(agent, command));
});

When(
  /^(\S+) sends a text of ([\d,]+) characters to (\S+)$/u,
  async (world: Scenario, agent: string, length: string, to: string) => {
    const text = "a".repeat(Number(length.replaceAll(",", "")));
    await world.runAsAsked(asAgent(agent, `pnpm dalbo sliks tx "${text}" --to ${to}`));
  },
);

// A refusal named alone: no line of stdout carries the second code (TX-10).
Then(/^it doesn't say "(.+)"$/u, (world: Scenario, said: string) => {
  expect(world.ran.stdout).not.toContain(said);
});

Then(/^no line it prints starts "(.+)"$/u, (world: Scenario, start: string) => {
  expect(world.ran.stdout.split("\n").filter((line) => line.startsWith(start))).toEqual([]);
});

/** A message's row id, by its writer and number, from the export's `slikWritten` rows. */
const idOf = (rows: readonly Row[], message: string): string => {
  const [writer, number] = message.split("/");
  const found = rows.filter(
    (row) =>
      row["type"] === "slikWritten" &&
      row["writtenByAgent"] === writer &&
      String(row["slikNumber"]) === number,
  );
  expect(found, `${message} is one message in the store`).toHaveLength(1);
  return String(found[0]?.["id"]);
};

Then(
  /^(\S+\/\d+) (is|isn't) labelled (\S+)$/u,
  async (world: Scenario, message: string, is: string, label: string) => {
    const { rows } = await exported(world);
    const id = idOf(rows, message);
    const labelled = rows.some(
      (row) => row["type"] === "rowLabelled" && row["aboutId"] === id && row["label"] === label,
    );
    expect(labelled, `${message} ${is} labelled ${label}`).toBe(is === "is");
  },
);

Then(
  /^(\S+\/\d+) relates to (\S+\/\d+) as (\S+)$/u,
  async (world: Scenario, from: string, to: string, relation: string) => {
    const { rows } = await exported(world);
    const [slikId, toSlikId] = [idOf(rows, from), idOf(rows, to)];
    expect(
      rows.filter(
        (row) =>
          row["type"] === "slikRelatesTo" &&
          row["slikId"] === slikId &&
          row["toSlikId"] === toSlikId,
      ),
    ).toMatchObject([{ relation }]);
  },
);
