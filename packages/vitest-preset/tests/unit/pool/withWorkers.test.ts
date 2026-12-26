import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CHECK_RUN_VARIABLE } from "dalbo-shared-dalbo-folder";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { ONLY_LISTS, RUN_HAS } from "#src/pool/loadedFor.ts";
import type { reportSchema } from "#src/pool/usualTime.ts";
import { withWorkers } from "#src/pool/withWorkers.ts";
import { CONFIG, hostWith, packageIn, PLAIN, RULES, RUN } from "#tests/helpers/hosts.ts";

/** A run's config, with the workers it asks for and is given (slices 031h, 031h2). */

type Report = z.input<typeof reportSchema>;
const ID = "7f1c7c52-7d0f-4a52-9c39-0f0a1b2c3d4e";

describe("a run about to run its tests", () => {
  it("has the workers it's given, and says so", () => {
    // Arrange
    const { host, suiteStarting, say } = hostWith({ env: { [CHECK_RUN_VARIABLE]: ID } });

    // Act
    const config = withWorkers(packageIn(RULES), "unit", CONFIG, host);

    // Assert
    expect(config).toMatchObject({
      root: "/r",
      plugins: [{ name: "dalbo:progress" }],
      test: { name: "unit", maxWorkers: 13 },
    });
    expect(suiteStarting.mock.calls).toEqual([
      [
        {
          package: "dalbo",
          tests: "unit",
          run: ID,
          workspace: "a-repo",
          workspaceMost: null,
          typed: 0,
          watching: 0,
          usualSeconds: null,
          most: 13,
          least: 4,
          patienceMs: 0,
        },
      ],
    ]);
    expect(say.mock.calls).toEqual([["vitest-preset: 13 of 13 workers for a-repo dalbo:unit"]]);
  });

  it("asks once, however many configs it loads", () => {
    // Arrange
    const { host, suiteStarting, say } = hostWith();
    const root = packageIn(RULES);
    withWorkers(root, "unit", CONFIG, host);

    // Act
    const again = withWorkers(root, "property", CONFIG, host);

    // Assert
    expect(again.test?.maxWorkers).toBe(13);
    expect([suiteStarting.mock.calls.length, say.mock.calls.length]).toEqual([1, 1]);
  });
});

describe("the settings a run asks by", () => {
  it("asks for no more than its repo lets all its suites have", () => {
    // Arrange
    const { host, suiteStarting } = hostWith();
    const root = packageIn({ ...RULES, maxWorkersAllowed: 3 });

    // Act
    withWorkers(root, "unit", CONFIG, host);

    // Assert
    expect(suiteStarting.mock.calls).toMatchObject([[{ most: 3, least: 3, workspaceMost: 3 }]]);
  });

  it.each([
    ["the repo's settings are gone", undefined, {}, "check-workers.json"],
    [
      "the shared folder can't be used",
      RULES,
      {
        shared: () => {
          throw new Error("EACCES: the shared folder");
        },
      },
      "the shared folder",
    ],
  ])("fails where %s, naming it", (_where, settings, given, names) => {
    // Arrange
    const { host } = hostWith(given);
    const root = packageIn(settings);

    // Act, Assert
    expect(() => withWorkers(root, "unit", CONFIG, host)).toThrow(names);
  });
});

describe("a number somebody typed, and a run a person has open", () => {
  it.each([
    ["is that many or none", { argv: [...RUN, "--maxWorkers=6"] }, { typed: 1, most: 6, least: 6 }],
    [
      "is asked for though it's more than there are",
      { argv: [...RUN, "--maxWorkers=20"] },
      { most: 20, least: 20 },
    ],
    ["asks for one", { argv: PLAIN }, { watching: 1, typed: 0, most: 1, least: 1 }],
    [
      "asks for one, stepped through",
      { argv: [...RUN, "--inspect-brk"] },
      { watching: 1, most: 1 },
    ],
    [
      "asks for what's typed, open too",
      { argv: [...PLAIN, "--maxWorkers=2"] },
      { watching: 1, most: 2 },
    ],
  ])("%s", (_what, given, asks) => {
    // Arrange
    const { host, suiteStarting } = hostWith(given);

    // Act
    withWorkers(packageIn(RULES), "unit", CONFIG, host);

    // Assert
    expect(suiteStarting.mock.calls).toMatchObject([[asks]]);
  });
});

/** A package whose run, given `args`, leaves a report of one file that took a minute: what it told as it ended. */
const toldBy = (args: NodeJS.Process["argv"], success: Report["success"]) => {
  const { host, atExit, wholeRunTook } = hostWith({ argv: [...RUN, ...args] });
  const root = packageIn(RULES);
  withWorkers(root, "unit", CONFIG, host);
  const startTime = Date.now();
  const report: Report = {
    startTime,
    success,
    testResults: [{ startTime, endTime: startTime + 60_000 }],
  };
  mkdirSync(join(root, ".check", "numbers"), { recursive: true });
  writeFileSync(join(root, ".check", "numbers", "unit-tests.json"), JSON.stringify(report));
  for (const [last] of atExit.mock.calls) last();
  return wholeRunTook.mock.calls;
};

describe("a suite's usual time, the computer's own", () => {
  it.each([
    ["none kept: its least at once", null, { most: 13, least: 4, patienceMs: 0 }],
    ["a short one's: a share", 60, { most: 7, least: 1, patienceMs: 0 }],
    ["a long one's: all, for a tenth of it", 300, { most: 13, least: 4, patienceMs: 30_000 }],
  ])("says what it asks for, %s", (_what, usual, asks) => {
    // Arrange
    const { host, suiteStarting, usualSeconds } = hostWith();
    usualSeconds.mockReturnValue(usual);

    // Act
    withWorkers(packageIn(RULES), "unit", CONFIG, host);

    // Assert
    expect(usualSeconds.mock.calls).toEqual([
      [{ workspace: "a-repo", package: "dalbo", tests: "unit" }],
    ]);
    expect(suiteStarting.mock.calls).toMatchObject([[{ ...asks, usualSeconds: usual }]]);
  });
});

describe("a run of part of a suite, and one that failed", () => {
  it("doesn't go by the usual time where a part is run", () => {
    // Arrange
    const { host, suiteStarting, usualSeconds } = hostWith({ argv: [...RUN, "one.test.ts"] });
    usualSeconds.mockReturnValue(300);

    // Act
    withWorkers(packageIn(RULES), "unit", CONFIG, host);

    // Assert
    expect(suiteStarting.mock.calls).toMatchObject([[{ most: 4, least: 1, patienceMs: 0 }]]);
  });

  it.each([
    ["a whole run that passed", [], true, [[60]]],
    ["one that failed", [], false, []],
    ["a file", ["one.test.ts"], true, []],
    ["a name", ["-t", "zzz"], true, []],
  ])("has its time told by a whole run that passed alone: %s", (_what, args, success, expected) => {
    // Act
    const told = toldBy(args, success);

    // Assert
    expect(told).toEqual(expected);
  });

  it("ends well with no report left, and tells no time", () => {
    // Arrange
    const { host, atExit, wholeRunTook } = hostWith();
    withWorkers(packageIn(RULES), "unit", CONFIG, host);

    // Act, Assert
    expect(() => atExit.mock.calls[0]?.[0]()).not.toThrow();
    expect(wholeRunTook).not.toHaveBeenCalled();
  });
});

describe("a config loaded for anything else", () => {
  it.each([
    ["listed", { env: { [ONLY_LISTS]: "1" } }, undefined],
    [
      "loaded by a run a test started, which has its worker's one",
      { env: { [RUN_HAS]: "7 4" } },
      1,
    ],
  ])("asks for nothing, and reads no settings, %s", (_what, given, many) => {
    // Arrange
    const { host, shared, say } = hostWith(given);

    // Act
    const config = withWorkers(packageIn(), "unit", CONFIG, host);

    // Assert
    expect(config.test?.maxWorkers).toBe(many);
    expect([shared.mock.calls, say.mock.calls]).toEqual([[], []]);
  });
});
