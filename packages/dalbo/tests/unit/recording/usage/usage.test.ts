import { object } from "@optique/core";
import { describe, expect, it } from "vitest";
import { cliWordSchema, usageSchema } from "../../../../src/cli/words.ts";
import { factId } from "../../../../src/facts/factId.ts";
import {
  blobSchema,
  commandFreeTextSchema,
  commandNameSchema,
  dalboVersionSchema,
  machineNameSchema,
} from "../../../../src/facts/kinds/brands.ts";
import { type Agent, agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { repoIdSchema } from "../../../../src/facts/storeWhere.ts";
import { commandRow, type Ending } from "../../../../src/recording/row.ts";
import {
  type RanStored,
  renderUsage,
  sinceSchema,
  type UsageAsked,
  usageOf,
  withPending,
} from "../../../../src/recording/usage/usage.ts";
import { cli } from "../../../helpers/cli.ts";
import { workspace } from "../../../helpers/sliceCommands.ts";

/** dalbo usage (slice-013a, Designs 5 and 21): a line a command, from the rows and the pending file. */

const ALL: UsageAsked = { command: null, agent: null, since: null };
const DEVALBO = agentSchema.parse("devalbo");
const REPO = repoIdSchema.parse("0123456789ab");
const CONDITIONS = {
  dalboVersion: dalboVersionSchema.parse("0".repeat(40)),
  catalogBlob: blobSchema.parse("0".repeat(64)),
  machineName: machineNameSchema.parse("unnamed"),
};
const DONE: Ending = { outcome: "done", refusalCode: null };

/** A run's row as `commandRow` makes it, `ms` long, started `day` of December 2026. */
const factOf = (name: string | null, ending: Ending, ms: number, day = 14) => {
  const startedAt = Date.UTC(2026, 11, day, 10);
  const words = (name ?? "frob").split(" ").map((word) => cliWordSchema.parse(word));
  return commandRow(
    {
      name: name === null ? null : commandNameSchema.parse(name),
      options: name === null ? null : object({}),
      read: name !== null,
      words,
      usage: usageSchema.parse("usage"),
      why: null,
      program: "dalbo",
      inRun: null,
    },
    ending,
    { startedAt, at: startedAt + ms },
    REPO,
    CONDITIONS,
  );
};

/** The row as a store lists it: its id worked out as a write gives it. */
const stored = async (
  name: string | null,
  ending: Ending,
  ms: number,
  { day = 14, by = DEVALBO }: { readonly day?: number; readonly by?: Agent } = {},
): Promise<RanStored> => {
  const { type, ...fields } = factOf(name, ending, ms, day);
  return { ...fields, id: await factId({ type, ...fields }, by), author: by };
};

describe("the table, a line a command", () => {
  it("counts each command's runs by how they ended, its median the lower middle and its longest, a block's git lines as git", async () => {
    const rows = [
      await stored("slices", DONE, 4),
      await stored("slices", DONE, 9),
      await stored("slices", { outcome: "refused", refusalCode: "STORE_LOCKED" }, 1),
      await stored("slices", { outcome: "failed", refusalCode: null }, 30),
      await stored("init", DONE, 7),
      await stored(null, { outcome: "refused", refusalCode: null }, 2),
      { ...(await stored(null, DONE, 3)), commandTyped: commandFreeTextSchema.parse("git status") },
    ];
    expect(usageOf(rows, ALL)).toEqual([
      { command: "git", runs: 1, done: 1, refused: 0, failed: 0, median: 3, longest: 3 },
      { command: "init", runs: 1, done: 1, refused: 0, failed: 0, median: 7, longest: 7 },
      { command: "slices", runs: 4, done: 2, refused: 1, failed: 1, median: 4, longest: 30 },
      { command: null, runs: 1, done: 0, refused: 1, failed: 0, median: 2, longest: 2 },
    ]);
  });

  it("lays the table out a column each, names flush left and numbers right", async () => {
    const rows = [
      await stored("slices", DONE, 4),
      await stored("slices", { outcome: "failed", refusalCode: null }, 30),
      await stored(null, { outcome: "refused", refusalCode: null }, 2),
    ];
    expect(renderUsage(usageOf(rows, ALL))).toBe(
      [
        "command          runs  done  refused  failed  median  longest",
        "slices              2     1        0       1    4 ms    30 ms",
        "(not a command)     1     0        1       0    2 ms     2 ms",
      ].join("\n"),
    );
    expect(renderUsage([])).toBe("dalbo: no commands run");
  });
});

describe("what the table keeps to, and what it counts once", () => {
  it("keeps to one command, one agent's runs, and those started since a time", async () => {
    const cl = agentSchema.parse("cl-vk7");
    const rows = [
      await stored("slices", DONE, 4),
      await stored("init", DONE, 7, { by: cl }),
      await stored("slices", DONE, 5, { day: 1 }),
    ];
    const names = (asked: Partial<UsageAsked>) =>
      usageOf(rows, { ...ALL, ...asked }).map(({ command, runs }) => [command, runs]);
    expect(names({ command: commandNameSchema.parse("init") })).toEqual([["init", 1]]);
    expect(names({ agent: cl })).toEqual([["init", 1]]);
    expect(names({ since: sinceSchema.parse("2026-12-10") })).toEqual([
      ["init", 1],
      ["slices", 1],
    ]);
    expect(names({ since: sinceSchema.parse("2026-12-14T10:00:00Z") })).toEqual([
      ["init", 1],
      ["slices", 1],
    ]);
  });

  it("counts a row both in the store and still pending once, by its id, and one pending twice once", async () => {
    const both = await stored("slices", DONE, 4);
    const waiting = { fact: factOf("slices", DONE, 4), author: DEVALBO, missing: null };
    const another = { fact: factOf("init", DONE, 3), author: DEVALBO, missing: null };
    const rows = await withPending([both], [waiting, another, another]);
    expect(rows.map(({ commandName }) => commandName)).toEqual(["slices", "init"]);
  });
});

describe("--since (Design 21)", () => {
  it("takes an ISO date from its start, or a time in UTC, and refuses one with an offset", () => {
    expect(sinceSchema.parse("2026-12-14")).toBe("2026-12-14T00:00:00.000Z");
    expect(sinceSchema.parse("2026-12-14T10:30:00Z")).toBe("2026-12-14T10:30:00.000Z");
    expect(sinceSchema.safeParse("2026-12-14T10:30:00+01:00").success).toBe(false);
  });
});

describe("dalbo usage, through the CLI", () => {
  it("says none's been run before anything has", async () => {
    const fake = workspace();
    expect((await cli(fake, "usage")).code).toBe(0);
    expect(fake.printed).toEqual(["dalbo: no commands run"]);
  });

  it("reads the store and the pending file: a read counts as soon as it's run", async () => {
    const fake = workspace();
    await cli(fake, "slice", "add", "--name", "one");
    await cli(fake, "slices");
    fake.printed.length = 0;
    expect((await cli(fake, "usage", "--since", "2026-12-01")).code).toBe(0);
    const [table] = fake.printed;
    expect(table).toContain("slice add");
    expect(table).toContain("slices");
    expect((await cli(fake, "usage", "--since", "yesterday")).code).toBe(2);
  });
});
