import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { describe, expect, it, vi } from "vitest";
import { packageRootSchema } from "../../../src/index.ts";
import { tempFolder } from "../../../src/inTests/tempFolders.ts";
import {
  type Host,
  loadedFor,
  ONLY_LISTS,
  RUN_HAS,
  THIS_HOST,
  withWorkers,
} from "../../../src/pool/withWorkers.ts";
import { inMemoryPool } from "../../helpers/inMemoryPool.ts";

/** A run's config, with the workers it claims (slice-031h, Design 7). */

const CONFIG = { root: "/r", test: { name: "unit" } };
/** More than the pool's 13, so a suite of them wants it all. */
const TEST_FILES = Array.from({ length: 14 }, (_, index) => `${index}.test.ts`);
const RUN = ["node", "/repo/node_modules/vitest/vitest.mjs", "run"];

const refused = () => {
  throw new Error("EACCES: no home to write in");
};

const hostWith = (given: Partial<Host> = {}) => {
  const { files, held } = inMemoryPool();
  const home = tempFolder("home-");
  const [say, atExit] = [vi.fn<Host["say"]>(), vi.fn<Host["atExit"]>()];
  const env: NodeJS.ProcessEnv = { ...given.env };
  const host: Host = {
    argv: RUN,
    pid: 412,
    home: () => home,
    cores: 14,
    watches: true,
    files,
    say,
    atExit,
    ...given,
    env,
    tell: (had) => {
      env[RUN_HAS] = had;
    },
  };
  return { host, held, say, atExit };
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
const SETTINGS = JSON.stringify({ workspace: "a-repo", longFromSeconds: 120, leastForLong: 4 });

describe("a run about to run its tests", () => {
  it("has the workers it claimed, says so, and gives them back as it ends", () => {
    const { host, held, say, atExit } = hostWith();
    const config = withWorkers(packageIn(SETTINGS), "unit", CONFIG, host);
    expect(config).toEqual({ root: "/r", test: { name: "unit", maxWorkers: 13 } });
    expect(say.mock.calls.flat().join("\n")).toMatch(
      /^vitest-preset: 13 of 13 workers for repo-\S+ dalbo:unit$/u,
    );
    expect(held.size).toBe(13);
    atExit.mock.calls[0]?.[0]();
    expect(held.size).toBe(0);
  });

  it("claims once, however many configs it loads", () => {
    const { host, held, say } = hostWith();
    const root = packageIn(SETTINGS);
    withWorkers(root, "unit", CONFIG, host);
    expect(withWorkers(root, "property", CONFIG, host).test?.maxWorkers).toBe(13);
    expect([held.size, say.mock.calls.length]).toEqual([13, 1]);
  });

  it("fails where the repo's settings are gone, naming the file", () => {
    const { host } = hostWith();
    expect(() => withWorkers(packageIn(), "unit", CONFIG, host)).toThrow("check-workers.json");
  });

  it("isn't failed by the pool's own fault: it says why, once, and has Vitest's own number", () => {
    const { files } = inMemoryPool();
    const { host, say } = hostWith({ files: { ...files, claim: refused } });
    const root = packageIn(SETTINGS);
    expect(withWorkers(root, "unit", CONFIG, host)).toBe(CONFIG);
    expect(withWorkers(root, "unit", CONFIG, host)).toBe(CONFIG);
    expect(say.mock.calls).toEqual([
      [
        "vitest-preset: no worker pool, so Vitest's own number of workers: Error: EACCES: no home to write in",
      ],
    ]);
  });
});

describe("a run's time, kept for the next", () => {
  it("is guided by the last whole run's time, whatever ran since", () => {
    const root = packageIn(SETTINGS);
    const numbers = join(root, ".check", "numbers");
    mkdirSync(numbers, { recursive: true });
    /** A run given `args` whose one file took `ms`: how many workers it had. */
    const ran = (args: NodeJS.Process["argv"], ms: ReturnType<typeof Date.now>) => {
      const { host, atExit } = hostWith({ argv: [...RUN, ...args] });
      const had = withWorkers(root, "unit", CONFIG, host).test?.maxWorkers;
      const testResults = [{ startTime: 1000, endTime: 1000 + ms }];
      const report = JSON.stringify({ startTime: 1000, success: true, testResults });
      writeFileSync(join(numbers, "unit-tests.json"), report);
      atExit.mock.calls[0]?.[0]();
      return had;
    };
    const parts = [ran([], 60_000), ran(["one.test.ts"], 10), ran(["-t", "zzz"], 0)];
    expect([...parts, ran([], 60_000)]).toEqual([13, 4, 4, 7]);
  });

  it("isn't asked for more than its `--maxWorkers`", () => {
    const { host, held } = hostWith({ argv: [...RUN, "--maxWorkers=6"] });
    withWorkers(packageIn(SETTINGS), "stress", CONFIG, host);
    expect(held.size).toBe(6);
  });

  it("ends well with no report left, and keeps no time", () => {
    const { host, atExit } = hostWith();
    const root = packageIn(SETTINGS);
    withWorkers(root, "unit", CONFIG, host);
    expect(() => atExit.mock.calls[0]?.[0]()).not.toThrow();
    expect(existsSync(join(root, ".check"))).toBe(false);
  });
});

const PLAIN = ["node", "/r/node_modules/vitest/vitest.mjs"];

describe("what a config is loaded for", () => {
  it.each([
    { is: "tests", given: {} },
    { is: "tests", given: { argv: ["node", "/r/node_modules/.bin/vitest", "--run"] } },
    { is: "tests", given: { env: { [RUN_HAS]: "412 4" } } },
    { is: "inside", given: { env: { [RUN_HAS]: "7 4" } } },
    { is: "inside", given: { env: { [RUN_HAS]: "7 0" } } },
    { is: "listing", given: { env: { [ONLY_LISTS]: "1" } } },
    { is: "listing", given: { argv: ["node", "/r/node_modules/vitest/vitest.mjs", "list"] } },
    { is: "listing", given: { argv: ["node", "/r/node_modules/knip/bin/knip.js"] } },
    { is: "listing", given: { argv: ["node"] } },
    { is: "watching", given: { argv: PLAIN } },
    { is: "watching", given: { argv: [...PLAIN, "--watch"], watches: false } },
    { is: "watching", given: { argv: [...PLAIN, "watch"], watches: false } },
    { is: "tests", given: { argv: PLAIN, watches: false } },
    { is: "tests", given: { argv: [...PLAIN, "--no-watch"] } },
  ])("is $is, given $given", ({ is, given }) => {
    expect(loadedFor(hostWith(given).host)).toBe(is);
  });

  it("claims nothing, and reads neither settings file, but for tests", () => {
    const { host, held, say } = hostWith({ env: { [RUN_HAS]: "7 4" } });
    expect(withWorkers(packageIn(), "unit", CONFIG, host)).toBe(CONFIG);
    expect([held.size, say.mock.calls]).toEqual([0, []]);
  });
});

describe("this process, as a run has it", () => {
  it("says its line on stderr, and gives back as the process ends", () => {
    const written = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const once = vi.spyOn(process, "once").mockReturnValue(process);
    const last = vi.fn<() => void>();
    THIS_HOST.say(shownWords("4 of 13 workers"));
    THIS_HOST.atExit(last);
    const said = [written.mock.calls, once.mock.calls];
    vi.restoreAllMocks();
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

  it("is inside a run already, here, so it claims nothing", () => {
    const root = packageIn();
    expect([loadedFor(THIS_HOST), withWorkers(root, "unit", CONFIG)]).toEqual(["inside", CONFIG]);
  });
});
