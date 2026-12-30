import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  factId,
  commandNameSchema,
  durationMsSchema,
  rowIdSchema,
  agentSchema,
  type LockTimes,
} from "dalbo-facts";
import { gatheredLockTimes, measuredRows } from "#src/recording/usage/lockTimes.ts";
import type { MeasuredStored } from "#src/recording/usage/lockTimings.contract.ts";
import { locksUsageOf, renderLocks } from "#src/recording/usage/locksUsage.ts";
import type { RanStored, UsageAsked } from "#src/recording/usage/usage.ts";
import { cli } from "#tests/helpers/cli.ts";
import { DEVALBO, DONE, factOf, stored } from "#tests/helpers/locks/ran.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** `dalbo usage --locks` (slice-033a): a line a command and a lock, from what its runs keep. */

const ALL: UsageAsked = { command: null, agent: null, since: null };
const NONE = "dalbo: no command has taken a lock";

/** Milliseconds, as a test writes them. */
type Ms = z.input<typeof durationMsSchema>;
const ms = (raw: Ms) => durationMsSchema.parse(raw);

/** A run's measures as a store lists them, from what its locks were told. */
const measuresOf = async (
  run: RanStored,
  tell: (times: LockTimes) => void,
): Promise<readonly MeasuredStored[]> => {
  const { times, take } = gatheredLockTimes();
  tell(times);
  const { id, author, ...fact } = run;
  const rows = await measuredRows({ ...fact, type: "commandRan" }, DEVALBO, take());
  return rows.map(({ type: _type, ...row }) => ({ ...row, id, author }));
};

/** Waited `waited`, and held it `held`, or was refused. */
const took =
  (lock: "folder" | "sqlite", waited: Ms, held: Ms | null) =>
  (times: LockTimes): void => {
    times.waited({ lock, waitedMs: ms(waited), seen: [] });
    if (held === null) times.refused(lock);
    else times.held(lock, ms(held));
  };

/** A run, and what its locks were told. */
type Told = readonly [run: RanStored, tell: ReturnType<typeof took>];

describe("the lines", () => {
  it("one a command and lock: its runs, those refused, the lower middle and the longest of each", async () => {
    // Arrange
    const kept = await stored("sliks tx", DONE, 1, {});
    const second = await stored("sliks tx", DONE, 2, {});
    const third = await stored("sliks tx", DONE, 3, {});
    const init = await stored("init", DONE, 4, {});
    const told: readonly Told[] = [
      [kept, took("sqlite", 0, 31)],
      [second, took("sqlite", 3, 40)],
      [third, took("sqlite", 200, null)],
      [init, took("folder", 9, 8)],
    ];
    const runs = told.map(([run]) => run);
    const measures = await Promise.all(told.map(([run, tell]) => measuresOf(run, tell)));

    // Act, Assert
    // a run listed twice, in the store and waiting, counts once
    expect(locksUsageOf([...runs, ...runs], measures.flat(), ALL)).toStrictEqual([
      {
        command: "init",
        lock: "folder",
        runs: 1,
        refused: 0,
        medianWait: 9,
        longestWait: 9,
        medianHold: 8,
        longestHold: 8,
      },
      {
        command: "sliks tx",
        lock: "sqlite",
        runs: 3,
        refused: 1,
        medianWait: 3,
        longestWait: 200,
        medianHold: 31,
        longestHold: 40,
      },
    ]);
  });
});

describe("which runs and measures count", () => {
  it("the folder's before SQLite's, one refused on the lock it names alone, its hold none (case 18)", async () => {
    // Arrange
    const run = await stored("sliks tx", DONE, 1, {});
    const measures = await measuresOf(run, (times) => {
      took("sqlite", 10_000, null)(times);
      took("folder", 12_000, 5)(times);
    });

    // Act, Assert
    expect(
      locksUsageOf([run], measures, ALL).map(({ lock, refused, longestHold }) => [
        lock,
        refused,
        longestHold,
      ]),
    ).toStrictEqual([
      ["folder", 0, 5],
      ["sqlite", 1, null],
    ]);
  });

  it("leaves out measures about no run here, or by another than dalbo, and runs not asked for", async () => {
    // Arrange
    const run = await stored("init", DONE, 1, {});
    const measures = await measuresOf(run, took("folder", 1, 1));
    const about = rowIdSchema.parse("zzzzzzzzzzzzzzzzzzzzzz");
    const asked = { ...ALL, agent: agentSchema.parse("cl-rv1") };

    // Act, Assert
    expect(locksUsageOf([], measures, ALL)).toStrictEqual([]);
    expect(locksUsageOf([run], measures, asked)).toStrictEqual([]);
    expect(
      locksUsageOf(
        [run],
        measures.map((row) => ({ ...row, aboutId: about })),
        ALL,
      ),
    ).toStrictEqual([]);
    expect(
      locksUsageOf(
        [run],
        measures.map((row) => ({ ...row, measuredBy: "by-hand" })),
        ALL,
      ),
    ).toStrictEqual([]);
  });
});

describe("the table", () => {
  it("lines up as the contract's, a hold nobody had a dash; none at all says so", async () => {
    // Arrange
    const run = await stored("sliks tx", DONE, 1, {});
    const measures = await measuresOf(run, (times) => {
      took("folder", 10_003, null)(times);
      took("sqlite", 3, 40)(times);
    });

    // Act, Assert
    expect(renderLocks(locksUsageOf([run], measures, ALL))).toBe(
      [
        "command   lock    runs  refused  median wait  longest wait  median hold  longest hold",
        "sliks tx  folder     1        1     10003 ms      10003 ms            -             -",
        "sliks tx  sqlite     1        0         3 ms          3 ms        40 ms         40 ms",
      ].join("\n"),
    );
    expect(renderLocks([])).toBe(NONE);
  });
});

/** A fake whose next command's locks come to what `times` is told. */
const locked = () => {
  const { times, take } = gatheredLockTimes();
  return { fake: workspace({ lockTimes: { take } }), times };
};

describe("dalbo usage --locks, through the CLI", () => {
  it("reads what's waiting and the store: the same line before its author's next write and after", async () => {
    // Arrange
    const { fake, times } = locked();
    took("folder", 5, 6)(times);
    await cli(fake, "slice", "add", "--name", "one");
    const asked = ["usage", "--locks", "--command", "slice add"];

    // Act
    const told = await cli(fake, ...asked);
    const before = told.printed;

    // Assert
    expect(before[0]).toContain("slice add  folder     1        0         5 ms");

    // Arrange
    await cli(fake, "slice", "set", "slice-001", "--state", "building");
    fake.printed.length = 0;

    // Act, Assert
    const after = await cli(fake, ...asked);
    expect(after.printed).toStrictEqual(before);
  });

  it("says none has, where none has", async () => {
    // Arrange
    const { fake } = locked();
    await cli(fake, "slices");
    fake.printed.length = 0;

    // Act, Assert
    const told = await cli(fake, "usage", "--locks");
    expect(told.printed).toStrictEqual([NONE]);
  });

  it("isn't asked with --block: a usage error", async () => {
    // Arrange
    const { fake } = locked();

    // Act
    const { code, printed } = await cli(fake, "usage", "--locks", "--block", "blk-1");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain("cannot be used together");
  });
});

describe("the id a measure names", () => {
  it("is its run's", async () => {
    // Arrange
    const fact = factOf("init", DONE, 1, 14);
    const by = agentSchema.parse("cl-rv1");
    const { times, take } = gatheredLockTimes();
    took("folder", 1, 1)(times);

    // Act
    const [row] = await measuredRows(fact, by, take());

    // Assert
    const id = await factId(fact, by);
    expect(row).toMatchObject({
      aboutId: id,
      atTime: fact.atTime,
      repoId: fact.repoId,
    });
    expect(commandNameSchema.parse(fact.commandName)).toBe("init");
  });
});
