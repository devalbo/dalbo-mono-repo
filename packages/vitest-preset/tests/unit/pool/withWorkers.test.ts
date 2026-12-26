import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { CHECK_RUN_VARIABLE } from "dalbo-shared-dalbo-folder";
import { describe, expect, it, vi } from "vitest";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import { loadedFor, ONLY_LISTS, RUN_HAS } from "#src/pool/loadedFor.ts";
import { type Host, THIS_HOST, withWorkers } from "#src/pool/withWorkers.ts";
import { packageRootSchema } from "#src/preset.ts";

/** A run's config, with the workers it asks for and is given (slices 031h, 031h2). */

const CONFIG = { root: "/r", test: { name: "unit" } };
/** More than the computer's 13, so a suite of them wants it all. */
const TEST_FILES = Array.from({ length: 14 }, (_, index) => `${index}.test.ts`);
const PLAIN = ["node", "/repo/node_modules/vitest/vitest.mjs"];
const RUN = [...PLAIN, "run"];
const ID = "7f1c7c52-7d0f-4a52-9c39-0f0a1b2c3d4e";

type Shared = ReturnType<Host["shared"]>;

/** A computer that gives each suite all it asks for. */
const hostWith = (given: Partial<Host> = {}) => {
  const suiteStarting = vi.fn<Shared["suiteStarting"]>(({ most }) => most);
  const [say, atExit] = [vi.fn<Host["say"]>(), vi.fn<Host["atExit"]>()];
  const env: NodeJS.ProcessEnv = { ...given.env };
  const shared = vi.fn<Host["shared"]>().mockReturnValue({
    suiteStarting,
    workersInAll: () => 13,
    progressed: vi.fn<Shared["progressed"]>(),
    waitsForPerson: vi.fn<Shared["waitsForPerson"]>(),
  });
  const host: Host = {
    argv: RUN,
    pid: 412,
    cores: 14,
    watches: true,
    shared,
    say,
    atExit,
    ...given,
    env,
    tell: (had) => {
      env[RUN_HAS] = had;
    },
  };
  return { host, suiteStarting, shared, say, atExit };
};
/** A package `dalbo` in a repo, with that repo's settings, if they're given. */
const packageIn = (settings?: Parameters<typeof writeFileSync>[1]) => {
  const repo = tempFolder("repo-");
  const root = join(repo, "packages", "dalbo");
  mkdirSync(root, { recursive: true });
  for (const file of TEST_FILES) writeFileSync(join(root, file), "");
  if (settings !== undefined) writeFileSync(join(repo, "check-workers.json"), settings);
  return packageRootSchema.parse(root);
};
const RULES = { workspace: "a-repo", longFromSeconds: 120, leastForLong: 4 };
const SETTINGS = JSON.stringify(RULES);

describe("a run about to run its tests", () => {
  it("has the workers it's given, and says so", () => {
    // Arrange
    const { host, suiteStarting, say } = hostWith({ env: { [CHECK_RUN_VARIABLE]: ID } });

    // Act
    const config = withWorkers(packageIn(SETTINGS), "unit", CONFIG, host);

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
    const root = packageIn(SETTINGS);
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
    const root = packageIn(JSON.stringify({ ...RULES, maxWorkersAllowed: 3 }));

    // Act
    withWorkers(root, "unit", CONFIG, host);

    // Assert
    expect(suiteStarting.mock.calls).toMatchObject([[{ most: 3, least: 3, workspaceMost: 3 }]]);
  });

  it.each([
    ["the repo's settings are gone", undefined, {}, "check-workers.json"],
    [
      "the shared folder can't be used",
      SETTINGS,
      {
        shared: () => {
          throw new Error("EACCES: /home/.dalbo");
        },
      },
      "/home/.dalbo",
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
    withWorkers(packageIn(SETTINGS), "unit", CONFIG, host);

    // Assert
    expect(suiteStarting.mock.calls).toMatchObject([[asks]]);
  });
});

describe("a run's time, kept for the next", () => {
  it("is guided by the last whole run's time, whatever ran since", () => {
    // Arrange
    const root = packageIn(SETTINGS);
    const numbers = join(root, ".check", "numbers");
    mkdirSync(numbers, { recursive: true });
    /** A run given `args` whose one file took `ms`: how many workers it had. */
    const ran = (args: NodeJS.Process["argv"], ms: ReturnType<typeof Date.now>) => {
      const { host, atExit } = hostWith({ argv: [...RUN, ...args] });
      const had = withWorkers(root, "unit", CONFIG, host).test?.maxWorkers;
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
    expect(each).toEqual([13, 4, 4, 7]);
  });

  it("ends well with no report left, and keeps no time", () => {
    // Arrange
    const { host, atExit } = hostWith();
    const root = packageIn(SETTINGS);
    withWorkers(root, "unit", CONFIG, host);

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
    const config = withWorkers(packageIn(), "unit", CONFIG, host);

    // Assert
    expect(config.test?.maxWorkers).toBe(many);
    expect([shared.mock.calls, say.mock.calls]).toEqual([[], []]);
  });
});

describe("this process, as a run has it", () => {
  it("says its line on stderr, and does what's last as the process ends", () => {
    // Arrange
    const written = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const once = vi.spyOn(process, "once").mockReturnValue(process);
    const last = vi.fn<() => void>();

    // Act
    THIS_HOST.say(shownWords("4 of 13 workers"));
    THIS_HOST.atExit(last);
    const said = [written.mock.calls, once.mock.calls];
    vi.restoreAllMocks();

    // Assert
    expect(said).toEqual([[["4 of 13 workers\n"]], [["exit", last]]]);
  });

  it("tells what it starts, and its own next config, what it has", () => {
    // Arrange
    vi.stubEnv(RUN_HAS, "");

    // Act
    THIS_HOST.tell("412 4");
    const told = [process.env[RUN_HAS], THIS_HOST.env[RUN_HAS]];
    vi.unstubAllEnvs();

    // Assert
    expect(told).toEqual(["412 4", "412 4"]);
  });

  it("is inside a run already, here, so it asks for nothing", () => {
    // Act
    const config = withWorkers(packageIn(), "unit", CONFIG);

    // Assert
    expect([loadedFor(THIS_HOST), config.test?.maxWorkers]).toEqual(["inside", 1]);
  });
});
