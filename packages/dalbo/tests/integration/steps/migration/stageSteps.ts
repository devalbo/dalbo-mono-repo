import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { agentNameSchema } from "../../../../src/facts/kinds/brands.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { freshFolder } from "../../../helpers/realDalbo.ts";
import {
  type StagedRow,
  stagedRowSchema,
} from "../../../../scripts/migrate-boxes/migrate.contract.ts";
import { MESSAGES, runMigration, stateOf } from "./migrationWorld.ts";

/**
 * The rehearsals stage (answer 68, devalbo's): `--stage <folder>` writes the rows a run would write to
 * `<folder>/<author>.rows.jsonl`, one a line, `{ kind, …fields, key, path, line }`, its report beside it, and no store;
 * the folder's other staged rows are what's already there, so the run order holds over files. The sitting's gate holds
 * `rows-as-staged`: the store's rows are the staged ones, by key and field.
 */

const AUTHORS = ["cl-albo1", "cl-ops1", "cl-rp1", "cl-rv1", "cl-vk7"];

const stageOf = async (world: Scenario): Promise<string> => {
  const state = stateOf(world);
  state.stage ??= await freshFolder();
  return state.stage;
};

const rowsFileOf = async (world: Scenario, author: string): Promise<string> =>
  join(await stageOf(world), `${author}.rows.jsonl`);

const stagedRowsOf = async (world: Scenario, author: string): Promise<readonly StagedRow[]> => {
  const file = await rowsFileOf(world, author);
  if (!existsSync(file)) return [];
  return (await readFile(file, "utf8"))
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => stagedRowSchema.parse(JSON.parse(line)));
};

const staging = async (world: Scenario, author: string, commit: string) => {
  const state = stateOf(world);
  state.author = author;
  state.commit = commit;
  return runMigration(
    world,
    ["--commit", commit, "--author", author, "--stage", await stageOf(world)],
    author === "devalbo" ? null : author,
  );
};

const stagedAsSetUp = async (world: Scenario, author: string, commit: string): Promise<void> => {
  const run = await staging(world, author, commit);
  expect({ code: run.code, out: run.stdout }, `${author}'s staging at ${commit}`).toMatchObject({
    code: 0,
  });
};

When(
  /^(\S+) stages the migration at (\S+)$/u,
  async (world: Scenario, agent: string, commit: string) => {
    await staging(world, agentNameSchema.parse(agent), commit);
  },
);

Given(
  /^(\S+) has staged the migration at (\S+)$/u,
  async (world: Scenario, agent: string, commit: string) => {
    await stagedAsSetUp(world, agentNameSchema.parse(agent), commit);
  },
);

// Answer 16's whole order over the folder: five authors, two rounds, then devalbo.
Given(
  /^every author has staged the migration at (\S+)$/u,
  async (world: Scenario, commit: string) => {
    for (const author of [...AUTHORS, ...AUTHORS, "devalbo"])
      await stagedAsSetUp(world, author, commit);
  },
);

When(
  /^(\S+) runs the migration gate over the staging$/u,
  async (world: Scenario, agent: string) => {
    const author = agentNameSchema.parse(agent);
    await runMigration(
      world,
      ["--gate", "--author", author, "--stage", await stageOf(world)],
      author === "devalbo" ? null : author,
    );
  },
);

// The staged rows of `author` hold a row of `kind` from the file `path` (a message's own, its relations, its seens).
Then(
  /^(\S+)'s staged rows hold an? (message|relation|seen) from (\S+)$/u,
  async (world: Scenario, author: string, kind: string, path: string) => {
    const rows = await stagedRowsOf(world, author);
    expect(
      rows.some((row) => row.kind === kind && row.path === `${MESSAGES}/${path}`),
      JSON.stringify(rows),
    ).toBe(true);
  },
);

Then(
  /^(\S+)'s staged rows hold no (message|relation|seen) from (\S+)$/u,
  async (world: Scenario, author: string, kind: string, path: string) => {
    const rows = await stagedRowsOf(world, author);
    expect(rows.filter((row) => row.kind === kind && row.path === `${MESSAGES}/${path}`)).toEqual(
      [],
    );
  },
);

Then(
  /^(\S+)'s staged report is beside its rows, with its page$/u,
  async (world: Scenario, author: string) => {
    const folder = await stageOf(world);
    expect({
      rows: existsSync(join(folder, `${author}.rows.jsonl`)),
      report: existsSync(join(folder, `${author}.jsonl`)),
      page: existsSync(join(folder, `${author}.md`)),
    }).toEqual({ rows: true, report: true, page: true });
  },
);

// What only a hand could do: a row the sitting will write, taken out of the staging after the gate passed over it.
Given(
  /^(\S+)'s staged message row from (\S+) is taken out$/u,
  async (world: Scenario, author: string, path: string) => {
    const file = await rowsFileOf(world, author);
    const lines = (await readFile(file, "utf8")).split("\n").filter((line) => line !== "");
    const kept = lines.filter((line) => {
      const row = stagedRowSchema.parse(JSON.parse(line));
      return !(row.kind === "message" && row.path === `${MESSAGES}/${path}`);
    });
    expect(kept.length, `${path}'s message row in ${author}'s staging`).toBe(lines.length - 1);
    await writeFile(file, kept.map((line) => `${line}\n`).join(""));
  },
);

// What only a hand could do: a message row staged that the sitting won't write, its number changed from one it will.
Given(
  /^(\S+)'s staging gains a message row numbered (\d+), copied from (\S+)'s$/u,
  async (world: Scenario, author: string, n: string, path: string) => {
    const file = await rowsFileOf(world, author);
    const text = await readFile(file, "utf8");
    const rows = text
      .split("\n")
      .filter((line) => line !== "")
      .map((line) => stagedRowSchema.parse(JSON.parse(line)));
    const from = rows.find((row) => row.kind === "message" && row.path === `${MESSAGES}/${path}`);
    expect(from, `${path}'s message row in ${author}'s staging`).toBeDefined();
    if (from?.kind !== "message") return;
    const copy = stagedRowSchema.parse({ ...from, key: { ...from.key, number: Number(n) } });
    await writeFile(file, `${text}${JSON.stringify(copy)}\n`);
  },
);

// What only a hand could do: a staged message's text changed after the gate passed over it, its key kept.
Given(
  /^(\S+)'s staged message row from (\S+) has its text changed to "(.+)"$/u,
  async (world: Scenario, author: string, path: string, changed: string) => {
    const file = await rowsFileOf(world, author);
    const lines = (await readFile(file, "utf8")).split("\n").filter((line) => line !== "");
    let found = 0;
    const out = lines.map((line) => {
      const row = stagedRowSchema.parse(JSON.parse(line));
      if (row.kind !== "message" || row.path !== `${MESSAGES}/${path}`) return line;
      found += 1;
      return JSON.stringify(stagedRowSchema.parse({ ...row, text: changed }));
    });
    expect(found, `${path}'s message row in ${author}'s staging`).toBe(1);
    await writeFile(file, out.map((line) => `${line}\n`).join(""));
  },
);

// Answer 70: a staged row carries no fact id, an id being the store's.
Then(/^(\S+)'s staged rows carry no fact id$/u, async (world: Scenario, author: string) => {
  const rows = await stagedRowsOf(world, author);
  expect(rows.length, `${author}'s staged rows`).toBeGreaterThan(0);
  expect(rows.filter((row) => "id" in row)).toEqual([]);
});

// Answer 70: a message's row keyed by its writer and number, `<writer>/<n>` as the steps name one.
Then(
  /^(\S+)'s staged rows hold the message (\S+)\/(\d+)$/u,
  async (world: Scenario, author: string, writer: string, n: string) => {
    const rows = await stagedRowsOf(world, author);
    expect(
      rows.filter(
        (row) =>
          row.kind === "message" && row.key.writer === writer && row.key.number === Number(n),
      ).length,
      JSON.stringify(rows),
    ).toBe(1);
  },
);
