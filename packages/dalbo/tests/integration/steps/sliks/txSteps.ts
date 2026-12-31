import { writeFile } from "node:fs/promises";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { type Agent, agentSchema, filePathSchema, type SliceId, sliceIdSchema } from "dalbo-facts";
import { beforeEachCommand, type Scenario } from "#tests/helpers/featureWorld.ts";
import { asShown, commandSchema, type FeatureCommand } from "#tests/helpers/featureWords.ts";
import { withoutCommandsRan } from "#tests/helpers/scenarioOutput.ts";
import {
  asPrinted,
  commandTextSchema,
  isSchema,
  type Many,
  manySchema,
  reading,
  type SaidMessage,
  saidMessageSchema,
  saidSchema,
  textSchema,
  wordsOf,
} from "#tests/integration/steps/reading.ts";
import { exported, type FieldText, fieldTextSchema, type Row } from "./exportSteps.ts";

/**
 * slice-012d's verification: commands run as an agent, as a clanker runs them (the contract's `When <agent> runs
 * "<command>"`): `DALBO_AUTHOR` and `DALBO_CLANKER` both that agent's. And what a message is, read from the store's own
 * export: its labels and relations, by `<writer>/<n>`.
 */

/** The line run as `agent`, its own two variables before it. */
const asAgent = (agent: Agent, command: FeatureCommand): FeatureCommand =>
  commandSchema.parse(`DALBO_AUTHOR=${agent} DALBO_CLANKER=${agent} ${command}`);

/** A step's agent, and the command it's run as. */
const agentRunsSchema = wordsOf([agentSchema, commandSchema]);

/** The seen marks in the store before a scenario's command, where it says none is written by it. */
const seenBefore = new WeakMap<Scenario, Many>();
const NOTHING_SEEN = "nothing is marked seen";

const seenIn = async (world: Scenario): Promise<readonly Row[]> => {
  const zip = await exported(world);
  return zip.rows.filter((row) => row["type"] === "slikSeen");
};

beforeEachCommand(async (world) => {
  if (!world.info.steps.includes(NOTHING_SEEN)) return;
  const seen = await seenIn(world);
  seenBefore.set(world, seen.length);
});

const runAs = async (world: Scenario, agent: Agent, command: FeatureCommand): Promise<void> => {
  await world.runAsAsked(asAgent(agent, command));
};

When(/^(\S+) runs "(.*)"$/u, reading(agentRunsSchema, runAs));

When(/^(\S+) runs:$/u, reading(wordsOf([agentSchema, commandTextSchema]), runAs));

Then(NOTHING_SEEN, async (world: Scenario) => {
  const before = seenBefore.get(world);
  if (before === undefined) throw new Error("the seen marks weren't counted: no command ran");
  const seen = await seenIn(world);
  expect(seen.length).toBe(before);
});

// The contract's: `rx` run as that agent, every message new to it then marked seen.
Given(
  /^(\S+) has run sliks rx$/u,
  reading(wordsOf([agentSchema]), async (world, agent) => {
    await world.setUp(asAgent(agent, commandSchema.parse("pnpm dalbo sliks rx --self")));
  }),
);

// The contract's: `tx` by that agent, `--re` the message, to its writer, that text.
Given(
  /^(\S+) answered (\S+)\/(\d+) with "(.+)"$/u,
  reading(
    wordsOf([agentSchema, agentSchema, manySchema, saidSchema]),
    async (world, agent, writer, number, text) => {
      const answer = `pnpm dalbo sliks tx "${text}" --to ${writer} --re ${writer}/${String(number)}`;
      await world.setUp(asAgent(agent, commandSchema.parse(answer)));
    },
  ),
);

// The set-up form, as the contract's `When` (cl-rv1 msg 245): it exits 0, or the scenario stops there.
const setUpAs = async (world: Scenario, agent: Agent, command: FeatureCommand): Promise<void> => {
  await world.setUp(asAgent(agent, command));
};

Given(/^(\S+) has run "(.*)"$/u, reading(agentRunsSchema, setUpAs));

// A look that doesn't count: the run must be refused, exit 2, or it would set up nothing it says.
Given(
  /^(\S+) has been refused "(.*)"$/u,
  reading(agentRunsSchema, async (world, agent, command) => {
    const run = await world.run(asAgent(agent, command));
    expect({ code: run.code, stdout: run.stdout }, command).toMatchObject({ code: 2 });
  }),
);

// A run that ends otherwise than 0, as the contract's POLL-07 needs (`--exit-code`'s 1): the exit said, or the scenario stops.
Given(
  /^(\S+) has run "(.*)", which exits (\d)$/u,
  reading(
    wordsOf([agentSchema, commandSchema, manySchema]),
    async (world, agent, command, code) => {
      const run = await world.run(asAgent(agent, command));
      expect({ code: run.code, stdout: run.stdout }, command).toMatchObject({ code });
    },
  ),
);

Given(/^(\S+) has run:$/u, reading(wordsOf([agentSchema, commandTextSchema]), setUpAs));

When(
  /^(\S+) sends a text of ([\d,]+) characters to (\S+)$/u,
  reading(wordsOf([agentSchema, manySchema, agentSchema]), async (world, agent, length, to) => {
    const sent = `pnpm dalbo sliks tx "${"a".repeat(length)}" --to ${to}`;
    await world.runAsAsked(asAgent(agent, commandSchema.parse(sent)));
  }),
);

/** stdout's lines, as `it prints:` reads them. */
const printed = (world: Scenario) => withoutCommandsRan(world.ran.stdout).split("\n");

// `…` one character or more within the line, as `it prints:` reads it.
const whichSchema = z.enum(["first", "second", "third"]);

Then(
  /^its (first|second|third) line is "(.+)"$/u,
  reading(wordsOf([whichSchema, saidSchema]), (world, which, line) => {
    const printedLine = printed(world)[whichSchema.options.indexOf(which)] ?? "";
    const shown = asPrinted(saidSchema.parse(printedLine));
    expect(shown, world.ran.stdout).toBe(asShown(asPrinted(line), shown));
  }),
);

// `poll`'s parts: its own headings, in the order printed; a page's `## To` in `## new` isn't one of them.
Then(
  "its headings are, in order:",
  reading(wordsOf([textSchema]), (world, headings) => {
    const expected = headings.split("\n");
    expect(printed(world).filter((line) => expected.includes(line))).toStrictEqual(expected);
  }),
);

// A refusal named alone: no line of stdout carries the second code (TX-10).
Then(
  /^it doesn't say "(.+)"$/u,
  reading(wordsOf([saidSchema]), (world, said) => {
    expect(world.ran.stdout).not.toContain(said);
  }),
);

const noneOrManySchema = z.union([z.literal("no").transform(() => 0), manySchema]);

// How many lines of stdout start so: `no line it prints starts "  poll "`, `1 line it prints starts "  respond: "`.
Then(
  /^(no|\d+) lines? it prints starts? "(.+)"$/u,
  reading(wordsOf([noneOrManySchema, saidSchema]), (world, count, start) => {
    const lines = world.ran.stdout.split("\n").filter((line) => line.startsWith(start));
    expect(lines, world.ran.stdout).toHaveLength(count);
  }),
);

/** A message's row id, by its writer and number, from the export's `slikWritten` rows. */
const idOf = (rows: readonly Row[], message: SaidMessage): FieldText => {
  const [writer, number] = message.split("/");
  const found = rows.filter(
    (row) =>
      row["type"] === "slikWritten" &&
      row["writtenByAgent"] === writer &&
      String(row["slikNumber"]) === number,
  );
  expect(found, `${message} is one message in the store`).toHaveLength(1);
  return fieldTextSchema.parse(found[0]?.["id"]);
};

Then(
  /^(\S+) (has|hasn't) seen (\S+\/\d+)$/u,
  reading(
    wordsOf([agentSchema, z.enum(["has", "hasn't"]), saidMessageSchema]),
    async (world, agent, has, message) => {
      const { rows } = await exported(world);
      const id = idOf(rows, message);
      const by = fieldTextSchema.parse(agent);
      const seen = rows.some(
        (row) => row["type"] === "slikSeen" && row["slikId"] === id && row["seenByAgent"] === by,
      );
      expect(seen, `${agent} ${has} seen ${message}`).toBe(has === "has");
    },
  ),
);

Then(
  /^(\S+\/\d+) (is|isn't) labelled (\S+)$/u,
  reading(
    wordsOf([saidMessageSchema, isSchema, fieldTextSchema]),
    async (world, message, is, label) => {
      const { rows } = await exported(world);
      const id = idOf(rows, message);
      const labelled = rows.some(
        (row) => row["type"] === "rowLabelled" && row["aboutId"] === id && row["label"] === label,
      );
      expect(labelled, `${message} ${is} labelled ${label}`).toBe(is === "is");
    },
  ),
);

Then(
  /^(\S+\/\d+) relates to (\S+\/\d+) as (\S+)$/u,
  reading(
    wordsOf([saidMessageSchema, saidMessageSchema, fieldTextSchema]),
    async (world, from, to, relation) => {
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
  ),
);

// A text too long to type, for `--file` (the contract's answer 20): in the scenario's folder, where dalbo runs.
Given(
  /^a file (\S+) holds ([\d,]+) characters$/u,
  reading(wordsOf([filePathSchema, manySchema]), async (world, name, length) => {
    await writeFile(world.path(name), "a".repeat(length));
  }),
);

/** What `--about` names: a slice, or a message. */
type About =
  | { readonly is: "slice"; readonly slice: SliceId }
  | { readonly is: "message"; readonly message: SaidMessage };
const aboutSchema = z.union([
  sliceIdSchema.transform((slice): About => ({ is: "slice", slice })),
  saidMessageSchema.transform((message): About => ({ is: "message", message })),
]);

/** What `--about` names, as a row: a slice by its `sliceAdded`, a message by its `slikWritten` (answer 19). */
const aboutOf = (rows: readonly Row[], about: About) => {
  if (about.is === "message")
    return { aboutKind: "slikWritten", aboutId: idOf(rows, about.message) };
  const slice = fieldTextSchema.parse(about.slice);
  const added = rows.filter((row) => row["type"] === "sliceAdded" && row["sliceId"] === slice);
  expect(added, `${slice} is one slice in the store`).toHaveLength(1);
  return { aboutKind: "sliceAdded", aboutId: fieldTextSchema.parse(added[0]?.["id"]) };
};

// `--about`'s highlight: the whole message (no words picked out), about the row it names.
Then(
  /^(\S+\/\d+) is highlighted whole about (\S+)$/u,
  reading(wordsOf([saidMessageSchema, aboutSchema]), async (world, message, about) => {
    const { rows } = await exported(world);
    const slikId = idOf(rows, message);
    expect(
      rows.filter((row) => row["type"] === "slikHighlighted" && row["slikId"] === slikId),
    ).toMatchObject([{ highlightedText: null, ...aboutOf(rows, about) }]);
  }),
);
