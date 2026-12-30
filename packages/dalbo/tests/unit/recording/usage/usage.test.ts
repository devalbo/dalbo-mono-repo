import { describe, expect, it } from "vitest";
import { commandFreeTextSchema, commandNameSchema, agentSchema } from "dalbo-facts";
import {
  renderUsage,
  sinceSchema,
  type UsageAsked,
  usageOf,
  withPending,
} from "#src/recording/usage/usage.ts";
import { cli } from "#tests/helpers/cli.ts";
import { DEVALBO, DONE, factOf, stored } from "#tests/helpers/locks/ran.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** dalbo usage (slice-013a, Designs 5 and 21): a line a command, from the rows and the pending file. */

const ALL: UsageAsked = { command: null, agent: null, since: null };
describe("the table, a line a command", () => {
  it("counts each command's runs by how they ended, its median the lower middle and its longest, a block's git lines as git", async () => {
    // Arrange
    const kept = await stored("slices", DONE, 4, {});
    const slower = await stored("slices", DONE, 9, {});
    const refused = await stored(
      "slices",
      { outcome: "refused", refusalCode: "STORE_LOCKED" },
      1,
      {},
    );
    const failed = await stored("slices", { outcome: "failed", refusalCode: null }, 30, {});
    const init = await stored("init", DONE, 7, {});
    const unknown = await stored(null, { outcome: "refused", refusalCode: null }, 2, {});
    const git = await stored(null, DONE, 3, {});
    const rows = [
      kept,
      slower,
      refused,
      failed,
      init,
      unknown,
      { ...git, commandTyped: commandFreeTextSchema.parse("git status") },
    ];

    // Act, Assert
    expect(usageOf(rows, ALL)).toStrictEqual([
      { command: "git", runs: 1, done: 1, refused: 0, failed: 0, median: 3, longest: 3 },
      { command: "init", runs: 1, done: 1, refused: 0, failed: 0, median: 7, longest: 7 },
      { command: "slices", runs: 4, done: 2, refused: 1, failed: 1, median: 4, longest: 30 },
      { command: null, runs: 1, done: 0, refused: 1, failed: 0, median: 2, longest: 2 },
    ]);
  });
});

describe("the table, laid out", () => {
  it("lays the table out a column each, names flush left and numbers right", async () => {
    // Arrange
    const kept = await stored("slices", DONE, 4, {});
    const failed = await stored("slices", { outcome: "failed", refusalCode: null }, 30, {});
    const refused = await stored(null, { outcome: "refused", refusalCode: null }, 2, {});
    const rows = [kept, failed, refused];

    // Act, Assert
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
    // Arrange
    const cl = agentSchema.parse("cl-vk7");
    const kept = await stored("slices", DONE, 4, {});
    const init = await stored("init", DONE, 7, { by: cl });
    const nextDay = await stored("slices", DONE, 5, { day: 1 });
    const rows = [kept, init, nextDay];
    const names = (asked: Partial<UsageAsked>) =>
      usageOf(rows, { ...ALL, ...asked }).map(({ command, runs }) => [command, runs]);

    // Act, Assert
    expect(names({ command: commandNameSchema.parse("init") })).toStrictEqual([["init", 1]]);
    expect(names({ agent: cl })).toStrictEqual([["init", 1]]);
    expect(names({ since: sinceSchema.parse("2026-12-10") })).toStrictEqual([
      ["init", 1],
      ["slices", 1],
    ]);
    expect(names({ since: sinceSchema.parse("2026-12-14T10:00:00Z") })).toStrictEqual([
      ["init", 1],
      ["slices", 1],
    ]);
  });

  it("counts a row both in the store and still pending once, by its id, and one pending twice once", async () => {
    // Arrange
    const both = await stored("slices", DONE, 4, {});
    const waiting = { fact: factOf("slices", DONE, 4, 14), author: DEVALBO, missing: null };
    const another = { fact: factOf("init", DONE, 3, 14), author: DEVALBO, missing: null };

    // Act
    const rows = await withPending([both], [waiting, another, another]);

    // Assert
    expect(rows.map(({ commandName }) => commandName)).toStrictEqual(["slices", "init"]);
  });
});

describe("--since (Design 21)", () => {
  it("takes an ISO date from its start, or a time in UTC, and refuses one with an offset", () => {
    // Act, Assert
    expect(sinceSchema.parse("2026-12-14")).toBe("2026-12-14T00:00:00.000Z");
    expect(sinceSchema.parse("2026-12-14T10:30:00Z")).toBe("2026-12-14T10:30:00.000Z");
    expect(sinceSchema.safeParse("2026-12-14T10:30:00+01:00").success).toBe(false);
  });
});

describe("dalbo usage, through the CLI", () => {
  it("says none's been run before anything has", async () => {
    // Arrange
    const fake = workspace({});

    // Act, Assert
    const told = await cli(fake, "usage");
    expect(told.code).toBe(0);
    expect(fake.printed).toStrictEqual(["dalbo: no commands run"]);
  });

  it("reads the store and the pending file: a read counts as soon as it's run", async () => {
    // Arrange
    const fake = workspace({});
    await cli(fake, "slice", "add", "--name", "one");
    await cli(fake, "slices");
    fake.printed.length = 0;

    // Act, Assert
    const told = await cli(fake, "usage", "--since", "2026-12-01");
    expect(told.code).toBe(0);

    // Assert
    const [table] = fake.printed;
    expect(table).toContain("slice add");
    expect(table).toContain("slices");

    // Act, Assert
    const wrong = await cli(fake, "usage", "--since", "yesterday");
    expect(wrong.code).toBe(2);
  });
});
