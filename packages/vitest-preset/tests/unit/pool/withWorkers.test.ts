import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CHECK_RUN_VARIABLE } from "dalbo-shared-dalbo-folder";
import { describe, expect, it } from "vitest";
import { ONLY_LISTS, RUN_HAS } from "#src/pool/loadedFor.ts";
import { withWorkersOf } from "#src/pool/withWorkers.ts";
import {
  CONFIG,
  hostWith,
  packageCopied,
  packageIn,
  PLAIN,
  RULES,
  RUN,
} from "#tests/helpers/hosts.ts";

/** A run's config, with the workers it asks for and is given (slices 031h, 031h2). */

const ID = "7f1c7c52-7d0f-4a52-9c39-0f0a1b2c3d4e";

describe("a run about to run its tests", () => {
  it("has the workers it's given, and says so", () => {
    // Arrange
    const { host, suiteStarting, say } = hostWith({ env: { [CHECK_RUN_VARIABLE]: ID } });

    // Act
    const config = withWorkersOf(host)(packageIn(RULES), "unit", CONFIG);

    // Assert
    expect(config).toMatchObject({
      root: "/r",
      plugins: [{ name: "dalbo:progress" }],
      test: { name: "unit", maxWorkers: 13 },
    });
    expect(suiteStarting.mock.calls).toStrictEqual([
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
    expect(say.mock.calls).toStrictEqual([
      ["vitest-preset: 13 of 13 workers for a-repo dalbo:unit"],
    ]);
  });
});

describe("a package whose folder has capitals, as StrykerJS's copy of one has", () => {
  it("is asked for in small letters", () => {
    // Arrange
    const { host, suiteStarting } = hostWith({});

    // Act
    withWorkersOf(host)(packageCopied(RULES), "unit", CONFIG);

    // Assert
    expect(suiteStarting.mock.calls).toMatchObject([[{ package: "sandbox-wkbbzf" }]]);
  });
});

describe("a run that loads several configs", () => {
  it("asks once, however many configs it loads", () => {
    // Arrange
    const { host, suiteStarting, say } = hostWith({});
    const root = packageIn(RULES);
    withWorkersOf(host)(root, "unit", CONFIG);

    // Act
    const again = withWorkersOf(host)(root, "property", CONFIG);

    // Assert
    expect(again.test?.maxWorkers).toBe(13);
    expect([suiteStarting.mock.calls.length, say.mock.calls.length]).toStrictEqual([1, 1]);
  });
});

describe("the settings a run asks by", () => {
  it("asks for no more than its repo lets all its suites have", () => {
    // Arrange
    const { host, suiteStarting } = hostWith({});
    const root = packageIn({ ...RULES, maxWorkersAllowed: 3 });

    // Act
    withWorkersOf(host)(root, "unit", CONFIG);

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
    expect(() => withWorkersOf(host)(root, "unit", CONFIG)).toThrow(names);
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
    withWorkersOf(host)(packageIn(RULES), "unit", CONFIG);

    // Assert
    expect(suiteStarting.mock.calls).toMatchObject([[asks]]);
  });
});

describe("a run's time, kept for the next", () => {
  it("is guided by the last whole run's time, whatever ran since", () => {
    // Arrange
    const root = packageIn(RULES);
    const numbers = join(root, ".check", "numbers");
    mkdirSync(numbers, { recursive: true });
    /** A run given `args` whose one file took `ms`: how many workers it had. */
    const ran = (args: NodeJS.Process["argv"], ms: ReturnType<typeof Date.now>) => {
      const { host, atExit } = hostWith({ argv: [...RUN, ...args] });
      const had = withWorkersOf(host)(root, "unit", CONFIG).test?.maxWorkers;
      const startTime = Date.now();
      const testResults = [{ startTime, endTime: startTime + ms }];
      const report = JSON.stringify({ startTime, success: true, testResults });
      writeFileSync(join(numbers, "unit-tests.json"), report);
      atExit.mock.calls[0]?.[0]();
      return had;
    };

    // Act
    const each = [
      ran([], 60_000),
      ran(["one.test.ts"], 10),
      ran(["-t", "zzz"], 0),
      ran([], 60_000),
    ];

    // Assert
    expect(each).toStrictEqual([13, 4, 4, 7]);
  });

  it("ends well with no report left, and keeps no time", () => {
    // Arrange
    const { host, atExit } = hostWith({});
    const root = packageIn(RULES);
    withWorkersOf(host)(root, "unit", CONFIG);

    // Act, Assert
    expect(() => atExit.mock.calls[0]?.[0]()).not.toThrow();
    expect(existsSync(join(root, ".check"))).toBe(false);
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
    const config = withWorkersOf(host)(packageIn(), "unit", CONFIG);

    // Assert
    expect(config.test?.maxWorkers).toBe(many);
    expect([shared.mock.calls, say.mock.calls]).toStrictEqual([[], []]);
  });
});
