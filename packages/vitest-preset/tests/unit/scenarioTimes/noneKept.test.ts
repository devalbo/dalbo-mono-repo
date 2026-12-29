import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  loadSchema,
  scenarioTimesReporter,
  tempFolder,
  timesPathSchema,
} from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { isWhole, type OfVitest } from "#src/scenarioTimes/everyScenario.ts";
import type { TimesRun } from "#src/scenarioTimes/reporter.ts";
import { landing } from "./timedScene.ts";

/** The runs whose times are kept by nobody, and none of which fails for it (slice-031i, cl-vk7/910). */

const ALL = [{}, {}];
/** Vitest, asked for the whole of two features but for what's said. */
const asked = (config: Partial<OfVitest["config"]>): OfVitest => ({
  config: { maxWorkers: 9, project: [], ...config },
  globTestSpecifications: () => Promise.resolve(ALL),
});
const { commit: AT } = landing();
const LAST = "the last whole run's";
/** A run with the last one's times where its own go. */
const runWith = (config: Partial<OfVitest["config"]>, more: Partial<TimesRun>) => {
  const root = timesPathSchema.parse(tempFolder("dalbo-none-kept-"));
  const file = timesPathSchema.parse(join(root, "numbers", "times.json"));
  mkdirSync(dirname(file));
  writeFileSync(file, LAST);
  const say = vi.fn<TimesRun["say"]>();
  const reporter = scenarioTimesReporter({
    root,
    file,
    parse: () => ({}),
    commitNow: () => Promise.resolve(AT),
    loadNow: () => loadSchema.parse(1),
    say,
    ...more,
  });
  reporter.onInit(asked(config));
  return { file, say, ...reporter };
};
const NONE = "no scenario's times are kept: ";

describe("whether a run was asked for every scenario", () => {
  it("is so of one with nothing left out", async () => {
    // Act
    const whole = await isWhole(asked({}), ALL);

    // Assert
    expect(whole).toBe(true);
  });

  it.each([
    ["a name", asked({ testNamePattern: /one/u }), ALL],
    ["a tag", asked({ tagsFilter: ["slice:031i"] }), ALL],
    ["a set of stores", asked({ project: ["scenarios-on-sqlite-store"] }), ALL],
    ["a part of the whole", asked({ shard: { index: 1, count: 2 } }), ALL],
    ["a line", asked({}), [{}, { testLines: [7] }]],
    ["a feature's file", asked({}), [{}]],
  ])("isn't of one asked for by %s", async (_by, vitest, features) => {
    // Act
    const whole = await isWhole(vitest, features);

    // Assert
    expect(whole).toBe(false);
  });
});

describe("a run of some of the scenarios", () => {
  it("writes none, says so once, and leaves the last whole run's", async () => {
    // Arrange
    const { file, say, onTestRunStart, onTestRunEnd } = runWith({}, {});

    // Act
    await onTestRunStart([{}]);
    await onTestRunEnd([], [], "passed");

    // Assert
    expect(readFileSync(file, "utf8")).toBe(LAST);
    expect(say).toHaveBeenCalledExactlyOnceWith(`${NONE}only some of the scenarios were asked for`);
  });

  it("writes none after a whole one in the same Vitest, as one that watches begins again", async () => {
    // Arrange
    const { file, say, onTestRunStart, onTestRunEnd } = runWith({}, {});
    await onTestRunStart(ALL);

    // Act
    await onTestRunStart([{}]);
    await onTestRunEnd([], [], "passed");

    // Assert
    expect(existsSync(file)).toBe(false);
    expect(say).toHaveBeenCalledExactlyOnceWith(`${NONE}only some of the scenarios were asked for`);
  });
});

describe("a run that was stopped", () => {
  it("writes none, and says so", async () => {
    // Arrange
    const { file, say, onTestRunStart, onTestRunEnd } = runWith({}, {});
    await onTestRunStart(ALL);

    // Act
    await onTestRunEnd([], [], "interrupted");

    // Assert
    expect(existsSync(file)).toBe(false);
    expect(say).toHaveBeenCalledExactlyOnceWith(`${NONE}the run was stopped before its end`);
  });
});

describe("times that can't be put away or written", () => {
  it("fail no run as it begins: it says why, once, and writes none at its end", async () => {
    // Arrange
    const { file, say, onTestRunStart, onTestRunEnd } = runWith(
      {},
      { file: timesPathSchema.parse(tempFolder("dalbo-a-folder-there-")) },
    );

    // Act
    await onTestRunStart(ALL);
    await onTestRunEnd([], [], "passed");

    // Assert
    expect(say).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(NONE));
    expect(readFileSync(file, "utf8")).toBe(LAST);
  });

  it("fail no run as it ends: it says why, and leaves nothing half written", async () => {
    // Arrange
    const { file, say, onTestRunStart, onTestRunEnd } = runWith({}, {});
    await onTestRunStart(ALL);
    mkdirSync(`${file}.writing`);

    // Act
    await onTestRunEnd([], [], "passed");

    // Assert
    expect(say).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("EISDIR"));
    expect(existsSync(file)).toBe(false);
  });
});
