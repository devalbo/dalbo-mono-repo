import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  atCommitSchema,
  commandNamedSchema,
  loadSchema,
  partMsSchema,
  scenarioTimesReporter,
  scenarioWatched,
  stepWords,
  tempFolder,
  testFileTextSchema,
  timesPathSchema,
  timesTold,
} from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import type { ParseScenarios } from "#src/scenarioTimes/knownBy.ts";
import { keptTimes } from "#src/scenarioTimes/keptText.ts";
import type { TimesRun } from "#src/scenarioTimes/reporter.ts";
import { landing } from "./timedScene.ts";

/** Every scenario's times, brought to one file as a run ends (slice-031i, Design 6). */

const parseTwo: ParseScenarios = () => ({
  feature: {
    children: [
      { scenario: { name: "one", tags: [], examples: [] } },
      { scenario: { name: "two", tags: [], examples: [] } },
    ],
  },
});

type Reporter = ReturnType<typeof scenarioTimesReporter>;
const { commit: AT } = landing();
const OTHER = atCommitSchema.parse("a".repeat(40));
/** The features there are, each asked for whole. */
const ALL = [{}, {}];
/** Vitest, asked for all of them. */
const askedWhole = (): Parameters<Reporter["onInit"]>[0] => ({
  config: { maxWorkers: 9, project: [] },
  globTestSpecifications: () => Promise.resolve(ALL),
});
/** A run in a repo with one feature in it, at one commit from its beginning to its end but where it's said. */
const runOfOne = (...commits: readonly Awaited<ReturnType<TimesRun["commitNow"]>>[]) => {
  const root = timesPathSchema.parse(tempFolder("dalbo-times-"));
  mkdirSync(join(root, "features"));
  writeFileSync(join(root, "features", "a.feature"), "Feature: a");
  const file = timesPathSchema.parse(join(root, "numbers", "times.json"));
  const commitNow = vi.fn<TimesRun["commitNow"]>(() => Promise.resolve(AT));
  for (const commit of commits) commitNow.mockResolvedValueOnce(commit);
  const say = vi.fn<TimesRun["say"]>();
  const loadNow = vi
    .fn<TimesRun["loadNow"]>(() => loadSchema.parse(7))
    .mockReturnValueOnce(loadSchema.parse(3.5));
  const reporter = scenarioTimesReporter({ root, file, parse: parseTwo, commitNow, loadNow, say });
  reporter.onInit(askedWhole());
  const begins = () => reporter.onTestRunStart(ALL);
  const ends = (features: Parameters<Reporter["onTestRunEnd"]>[0]) =>
    reporter.onTestRunEnd(features, [], "passed");
  return { root, file, say, begins, ends, ...reporter };
};
type Feature = Parameters<Reporter["onTestRunEnd"]>[0] extends Iterable<infer One> ? One : never;

/** One that ran, with one step and one command in it and no time. */
const timed = () => {
  const task = { meta: {} };
  const watched = scenarioWatched(() => partMsSchema.parse(0));
  watched.step({ step: stepWords("I run it"), isWhen: true });
  watched.program(commandNamedSchema.parse("init"));
  timesTold({ task }, watched.ends());
  return task;
};
const TIMED = timed();
const SKIPPED = { meta: {} };

const featureRan = (
  root: ReturnType<typeof timesPathSchema.parse>,
  tests: readonly (typeof TIMED)[],
  state: "passed" | "skipped",
): Feature => ({
  moduleId: join(root, "features", "a.feature"),
  project: { name: "scenarios-on-sqlite-store" },
  children: {
    allTests: () => tests.map(({ meta }) => ({ meta: () => meta, result: () => ({ state }) })),
  },
  diagnostic: () => ({ collectDuration: 30.4, setupDuration: 400.2 }),
});
const timesIn = (file: Parameters<typeof readFileSync>[0]) =>
  keptTimes(testFileTextSchema.parse(readFileSync(file, "utf8")));

describe("a run of the scenarios, its times written as it ends", () => {
  it("has each scenario that ran, by its feature, its set and its own place among them all", async () => {
    // Arrange
    const { root, file, begins, ends } = runOfOne();
    await begins();

    // Act
    await ends([
      featureRan(root, [SKIPPED, TIMED], "passed"),
      featureRan(root, [SKIPPED, SKIPPED], "passed"),
    ]);

    // Assert
    const { scenarios, loading, commit } = timesIn(file);
    expect(scenarios).toHaveLength(1);
    expect(scenarios).toMatchObject([
      { feature: "features/a.feature", scenario: "two", ranIn: "scenarios-on-sqlite-store" },
    ]);
    expect(loading).toBe(431);
    expect(commit).toBe(AT);
  });

  it("has each command and each step over them all", async () => {
    // Arrange
    const { root, file, begins, ends } = runOfOne();
    await begins();

    // Act
    await ends([featureRan(root, [TIMED, TIMED], "passed")]);

    // Assert
    const { commands, steps } = timesIn(file);
    expect(commands).toMatchObject([{ command: "init", times: 2 }]);
    expect(steps).toStrictEqual([{ step: "I run it", times: 2, ms: 0 }]);
  });

  it("leaves out a test that the feature has no scenario for", async () => {
    // Arrange
    const { root, file, begins, ends } = runOfOne();
    await begins();

    // Act
    await ends([featureRan(root, [SKIPPED, SKIPPED, TIMED], "passed")]);

    // Assert
    expect(timesIn(file)).toMatchObject({ scenarios: [], loading: 0 });
  });
});

describe("a scenario that skipped itself partway", () => {
  it("has no times kept, since only a part of it was run", async () => {
    // Arrange
    const { root, file, begins, ends } = runOfOne();
    await begins();

    // Act
    await ends([featureRan(root, [TIMED, TIMED], "skipped")]);

    // Assert
    expect(timesIn(file)).toMatchObject({ scenarios: [], commands: [], steps: [] });
  });
});

describe("how busy the computer was, kept with the times", () => {
  it("has the load as it began and as it ended, and its workers", async () => {
    // Arrange
    const { file, begins, ends } = runOfOne();
    await begins();

    // Act
    await ends([]);

    // Assert
    const { ranWith } = timesIn(file);
    expect(ranWith).toStrictEqual({ loadAsItBegan: 3.5, loadAsItEnded: 7, workers: 9 });
  });
});

describe("a run whose times are nobody's to keep", () => {
  it("puts the last run's away as it begins, so two are never mixed", async () => {
    // Arrange
    const { file, begins, ends } = runOfOne();
    await begins();
    await ends([]);

    // Act
    await begins();

    // Assert
    expect(existsSync(file)).toBe(false);
  });

  it.each([
    ["files weren't committed as it began", [null, AT]],
    ["files weren't committed as it ended", [AT, null]],
    ["files weren't committed at all", [null, null]],
    ["another commit was there by its end", [AT, OTHER]],
  ])("writes none, and says so, where %s", async (_what, commits) => {
    // Arrange
    const { file, say, begins, ends } = runOfOne(...commits);
    await begins();

    // Act
    await ends([]);

    // Assert
    expect(existsSync(file)).toBe(false);
    expect(say).toHaveBeenCalledExactlyOnceWith(
      "no scenario's times are kept: the files weren't one commit's from the run's beginning to its end",
    );
  });
});

describe("a second run, as where Vitest watches", () => {
  it("goes by the commit it began at itself, not the first one's", async () => {
    // Arrange
    const { file, begins, ends } = runOfOne(OTHER, OTHER);
    await begins();
    await ends([]);
    await begins();

    // Act
    await ends([]);

    // Assert
    expect(timesIn(file).commit).toBe(AT);
  });
});

describe("a scenario whose times are told twice", () => {
  it("is refused, as where its hooks are loaded twice", () => {
    // Arrange
    const { ends } = scenarioWatched(() => partMsSchema.parse(0));

    // Act
    const again = () => {
      timesTold({ task: TIMED }, ends());
    };

    // Assert
    expect(again).toThrow("told twice");
  });
});
