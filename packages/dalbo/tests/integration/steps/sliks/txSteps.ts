import { writeFile } from "node:fs/promises";
import { type DocString, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { beforeEachCommand, type Scenario } from "../../../helpers/featureWorld.ts";
import { asShown } from "../../../helpers/featureWords.ts";
import { withoutCommandsRan } from "../../../helpers/scenarioOutput.ts";
import { exported, type Row } from "./exportSteps.ts";

/**
 * slice-012d's verification: commands run as an agent, as a clanker runs them (the contract's `When <agent> runs
 * "<command>"`): `DALBO_AUTHOR` and `DALBO_CLANKER` both that agent's. And what a message is, read from the store's own
 * export: its labels and relations, by `<writer>/<n>`.
 */

/** The line run as `agent`, its own two variables before it. */
const asAgent = (agent: string, command: string): string =>
  `DALBO_AUTHOR=${agent} DALBO_CLANKER=${agent} ${command}`;

/** The seen marks in the store before a scenario's command, where it says none is written by it. */
const seenBefore = new WeakMap<Scenario, number>();
const NOTHING_SEEN = "nothing is marked seen";

const seenIn = async (world: Scenario): Promise<readonly Row[]> =>
  (await exported(world)).rows.filter((row) => row["type"] === "slikSeen");

beforeEachCommand(async (world) => {
  if (world.info.steps.includes(NOTHING_SEEN)) seenBefore.set(world, (await seenIn(world)).length);
});

const runAs = async (world: Scenario, agent: string, command: string): Promise<void> => {
  await world.runAsAsked(asAgent(agent, command));
};

When(/^(\S+) runs "(.*)"$/u, async (world: Scenario, agent: string, command: string) => {
  await runAs(world, agent, command);
});

When(/^(\S+) runs:$/u, async (world: Scenario, agent: string, command: DocString) => {
  await runAs(world, agent, command.toString().trim());
});

Then(NOTHING_SEEN, async (world: Scenario) => {
  const before = seenBefore.get(world);
  if (before === undefined) throw new Error("the seen marks weren't counted: no command ran");
  expect((await seenIn(world)).length).toBe(before);
});

// The contract's: `rx` run as that agent, every message new to it then marked seen.
Given(/^(\S+) has run sliks rx$/u, async (world: Scenario, agent: string) => {
  await world.setUp(asAgent(agent, "pnpm dalbo sliks rx --self"));
});

// The contract's: `tx` by that agent, `--re` the message, to its writer, that text.
Given(
  /^(\S+) answered (\S+)\/(\d+) with "(.+)"$/u,
  async (world: Scenario, agent: string, writer: string, number: string, text: string) => {
    await world.setUp(
      asAgent(agent, `pnpm dalbo sliks tx "${text}" --to ${writer} --re ${writer}/${number}`),
    );
  },
);

// The set-up form, as the contract's `When` (cl-rv1 msg 245): it exits 0, or the scenario stops there.
Given(/^(\S+) has run "(.*)"$/u, async (world: Scenario, agent: string, command: string) => {
  await world.setUp(asAgent(agent, command));
});

// A look that doesn't count: the run must be refused, exit 2, or it would set up nothing it says.
Given(
  /^(\S+) has been refused "(.*)"$/u,
  async (world: Scenario, agent: string, command: string) => {
    const run = await world.run(asAgent(agent, command));
    expect({ code: run.code, stdout: run.stdout }, command).toMatchObject({ code: 2 });
  },
);

// A run that ends otherwise than 0, as the contract's POLL-07 needs (`--exit-code`'s 1): the exit said, or the scenario stops.
Given(
  /^(\S+) has run "(.*)", which exits (\d)$/u,
  async (world: Scenario, agent: string, command: string, code: string) => {
    const run = await world.run(asAgent(agent, command));
    expect({ code: run.code, stdout: run.stdout }, command).toMatchObject({ code: Number(code) });
  },
);

Given(/^(\S+) has run:$/u, async (world: Scenario, agent: string, command: DocString) => {
  await world.setUp(asAgent(agent, command.toString().trim()));
});

When(
  /^(\S+) sends a text of ([\d,]+) characters to (\S+)$/u,
  async (world: Scenario, agent: string, length: string, to: string) => {
    const text = "a".repeat(Number(length.replaceAll(",", "")));
    await world.runAsAsked(asAgent(agent, `pnpm dalbo sliks tx "${text}" --to ${to}`));
  },
);

/** stdout's lines, as `it prints:` reads them. */
const printed = (world: Scenario): readonly string[] =>
  withoutCommandsRan(world.ran.stdout).split("\n");

// `…` one character or more within the line, as `it prints:` reads it.
const LINE_AT: readonly string[] = ["first", "second", "third"];

Then(
  /^its (first|second|third) line is "(.+)"$/u,
  (world: Scenario, which: string, line: string) => {
    const printedLine = printed(world)[LINE_AT.indexOf(which)] ?? "";
    expect(printedLine, world.ran.stdout).toBe(asShown(line, printedLine));
  },
);

// `poll`'s parts: its own headings, in the order printed; a page's `## To` in `## new` isn't one of them.
Then("its headings are, in order:", (world: Scenario, headings: DocString) => {
  const expected = headings.toString().split("\n");
  expect(printed(world).filter((line) => expected.includes(line))).toEqual(expected);
});

// A refusal named alone: no line of stdout carries the second code (TX-10).
Then(/^it doesn't say "(.+)"$/u, (world: Scenario, said: string) => {
  expect(world.ran.stdout).not.toContain(said);
});

// How many lines of stdout start so: `no line it prints starts "  poll "`, `1 line it prints starts "  respond: "`.
Then(
  /^(no|\d+) lines? it prints starts? "(.+)"$/u,
  (world: Scenario, count: string, start: string) => {
    const lines = world.ran.stdout.split("\n").filter((line) => line.startsWith(start));
    expect(lines, world.ran.stdout).toHaveLength(count === "no" ? 0 : Number(count));
  },
);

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
  /^(\S+) (has|hasn't) seen (\S+\/\d+)$/u,
  async (world: Scenario, agent: string, has: string, message: string) => {
    const { rows } = await exported(world);
    const id = idOf(rows, message);
    const seen = rows.some(
      (row) => row["type"] === "slikSeen" && row["slikId"] === id && row["seenByAgent"] === agent,
    );
    expect(seen, `${agent} ${has} seen ${message}`).toBe(has === "has");
  },
);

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

// A text too long to type, for `--file` (the contract's answer 20): in the scenario's folder, where dalbo runs.
Given(
  /^a file (\S+) holds ([\d,]+) characters$/u,
  async (world: Scenario, name: string, length: string) => {
    await writeFile(world.path(name), "a".repeat(Number(length.replaceAll(",", ""))));
  },
);

/** What `--about` names, as a row: a slice by its `sliceAdded`, a message by its `slikWritten` (answer 19). */
const aboutOf = (rows: readonly Row[], about: string): { aboutKind: string; aboutId: string } => {
  if (!about.startsWith("slice-")) return { aboutKind: "slikWritten", aboutId: idOf(rows, about) };
  const added = rows.filter((row) => row["type"] === "sliceAdded" && row["sliceId"] === about);
  expect(added, `${about} is one slice in the store`).toHaveLength(1);
  return { aboutKind: "sliceAdded", aboutId: String(added[0]?.["id"]) };
};

// `--about`'s highlight: the whole message (no words picked out), about the row it names.
Then(
  /^(\S+\/\d+) is highlighted whole about (\S+)$/u,
  async (world: Scenario, message: string, about: string) => {
    const { rows } = await exported(world);
    const slikId = idOf(rows, message);
    expect(
      rows.filter((row) => row["type"] === "slikHighlighted" && row["slikId"] === slikId),
    ).toMatchObject([{ highlightedText: null, ...aboutOf(rows, about) }]);
  },
);
