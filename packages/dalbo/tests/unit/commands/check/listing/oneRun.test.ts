import { describe, expect, it } from "vitest";
import {
  checkKept,
  runBegan,
  runEnded,
  runStage,
} from "#tests/helpers/across/checks/checksTold.ts";
import { runsTyped } from "#tests/helpers/across/checks/runsTyped.ts";

/** `dalbo runs <run>`, one whole (slice-003a4, Designs 12 and 13). */

const RUN = "8QmTq0aXb1cD2eF3gH4iJw";
const BEFORE = "f0WdTq0aXb1cD2eF3gH4iJ";
const AFTER = "zzzdTq0aXb1cD2eF3gH4iJ";

/** One in part, whole in the log, with another's lines among its own. */
const RUNS = [
  runBegan({ leftOut: ["unit"], runFor: "a hand-off", loadAtStart: 3.14, coreCount: 14 }),
  runStage({}),
  runBegan({ run: AFTER }),
  runStage({ run: AFTER, stage: "tests" }),
  runStage({ at: "2026-12-28T02:18:00.000Z", how: "passed" }),
  runEnded({ how: { is: "passed", partial: true } }),
];
const CHECKS = [checkKept({}, { waitedMs: 2000 }), checkKept({ run: AFTER }, {})];

describe("dalbo runs, given one", () => {
  it("has all it was run with, its stages, and each check's result", async () => {
    // Act
    const { exit, lines } = await runsTyped([RUN], { runs: RUNS, checks: CHECKS });

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual([
      `run       ${RUN}`,
      "who       cl-vk7",
      "for       a hand-off",
      "before    review",
      "commit    45c323c3d533a30ca71d0a7d9c22e294d5298acf",
      "over      every file as committed",
      "cache     none",
      "left out  unit",
      "began     12-28 02:14",
      "ended     passed in part, 11 m",
      "started   node checks.ts",
      "worktree  a-worktree",
      "folder    .",
      "computer  a-computer",
      "busy      3.1 processes for 14 cores, as it began",
      "",
      "STAGE   AT           HOW",
      "static  12-28 02:16  began",
      "static  12-28 02:18  passed",
      "",
      "CHECK  IN     HOW     TOOK  WAITED  FROM",
      "lint   facts  passed   1 m     2 s  run",
    ]);
  });
});

describe("what dalbo runs says of one", () => {
  it("leaves out what isn't known, and says so of what matters", async () => {
    // Arrange
    const began = runBegan({ leftOut: null, cache: null, before: null, loadAtStart: 1 });

    // Act
    const { lines } = await runsTyped([RUN], { runs: [began] });

    // Assert
    expect(lines).toContain("left out  not known: the program didn't say");
    expect(lines).toContain("over      not known: nobody looked at its end");
    expect(lines.join("\n")).not.toMatch(/^(?:for|before|cache|busy|STAGE|CHECK) /mu);
  });

  it.each([
    { over: "files not committed", lines: [runBegan({ filesUncommitted: true }), runEnded({})] },
    {
      over: "files or a commit that moved as it ran",
      lines: [runBegan({}), runEnded({ treeMoved: true })],
    },
  ])("says what it was run over: $over", async ({ over, lines: runs }) => {
    // Act
    const { lines } = await runsTyped([RUN], { runs });

    // Assert
    expect(lines).toContain(`over      ${over}`);
    expect(lines).toContain("left out  nothing");
  });
});

/** The last column of its one check, which came from the cache, after `before`. */
const fromOf = async (
  before: readonly Parameters<typeof checkKept>[],
  read: Parameters<typeof checkKept>[1],
) => {
  const checks = [
    ...before.map(([run, result]) => checkKept(run, result)),
    checkKept({}, { ...read, fromCache: true }),
    checkKept({ run: AFTER }, {}),
  ];
  const { lines } = await runsTyped([RUN], { runs: [runBegan({})], checks });
  return lines.at(-1)?.split("-  ").at(-1);
};

describe("a check that came from the cache", () => {
  it("names the last run before it that really ran it, over the same files", async () => {
    // Act
    const from = await fromOf(
      [
        [{ run: AFTER }, {}],
        [{ run: BEFORE }, {}],
        [{ run: AFTER }, { fromCache: true }],
      ],
      {},
    );

    // Assert
    expect(from).toBe(`the cache, run by ${BEFORE}`);
  });

  it.each([
    { why: "over other files", result: { filesRead: "fedcba9876543210" } },
    { why: "in another place", result: { place: "brands" } },
    { why: "of another check", result: { check: "unit" } },
  ])("isn't given a run $why", async ({ result }) => {
    // Act, Assert
    await expect(fromOf([[{ run: BEFORE }, result]], {})).resolves.toBe("the cache");
  });

  it("isn't given one that failed over the same files", async () => {
    // Act, Assert
    await expect(fromOf([[{ run: BEFORE }, { how: "failed" }]], {})).resolves.toBe("the cache");
  });

  it("isn't given one where nothing says what it read", async () => {
    // Act, Assert
    await expect(
      fromOf([[{ run: BEFORE }, { filesRead: null }]], { filesRead: null }),
    ).resolves.toBe("the cache");
  });
});
