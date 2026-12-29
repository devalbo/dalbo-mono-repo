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

const { commit: AT } = landing();
const OTHER = atCommitSchema.parse("a".repeat(40));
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
  reporter.onInit({ config: { maxWorkers: 9 } });
  return { root, file, say, ...reporter };
};
type Reporter = ReturnType<typeof scenarioTimesReporter>;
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
): Feature => ({
  moduleId: join(root, "features", "a.feature"),
  project: { name: "scenarios-on-sqlite-store" },
  children: { allTests: () => tests.map(({ meta }) => ({ meta: () => meta })) },
  diagnostic: () => ({ collectDuration: 30.4, setupDuration: 400.2 }),
});
const timesIn = (file: Parameters<typeof readFileSync>[0]) =>
  keptTimes(testFileTextSchema.parse(readFileSync(file, "utf8")));

describe("a run of the scenarios, its times written as it ends", () => {
  it("has each scenario that ran, by its feature, its set and its own place among them all", async () => {
    // Arrange
    const { root, file, onTestRunStart, onTestRunEnd } = runOfOne();
    await onTestRunStart();

    // Act
    await onTestRunEnd([featureRan(root, [SKIPPED, TIMED]), featureRan(root, [SKIPPED, SKIPPED])]);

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
    const { root, file, onTestRunStart, onTestRunEnd } = runOfOne();
    await onTestRunStart();

    // Act
    await onTestRunEnd([featureRan(root, [TIMED, TIMED])]);

    // Assert
    const { commands, steps } = timesIn(file);
    expect(commands).toMatchObject([{ command: "init", times: 2 }]);
    expect(steps).toStrictEqual([{ step: "I run it", times: 2, ms: 0 }]);
  });

  it("leaves out a test that the feature has no scenario for", async () => {
    // Arrange
    const { root, file, onTestRunStart, onTestRunEnd } = runOfOne();
    await onTestRunStart();

    // Act
    await onTestRunEnd([featureRan(root, [SKIPPED, SKIPPED, TIMED])]);

    // Assert
    expect(timesIn(file)).toMatchObject({ scenarios: [], loading: 0 });
  });
});

describe("how busy the computer was, kept with the times", () => {
  it("has the load as it began and as it ended, and its workers", async () => {
    // Arrange
    const { file, onTestRunStart, onTestRunEnd } = runOfOne();
    await onTestRunStart();

    // Act
    await onTestRunEnd([]);

    // Assert
    const { ranWith } = timesIn(file);
    expect(ranWith).toStrictEqual({ loadAsItBegan: 3.5, loadAsItEnded: 7, workers: 9 });
  });
});

describe("a run whose times are nobody's to keep", () => {
  it("puts the last run's away as it begins, so two are never mixed", async () => {
    // Arrange
    const { file, onTestRunStart, onTestRunEnd } = runOfOne();
    await onTestRunStart();
    await onTestRunEnd([]);

    // Act
    await onTestRunStart();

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
    const { file, say, onTestRunStart, onTestRunEnd } = runOfOne(...commits);
    await onTestRunStart();

    // Act
    await onTestRunEnd([]);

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
    const { file, onTestRunStart, onTestRunEnd } = runOfOne(OTHER, OTHER);
    await onTestRunStart();
    await onTestRunEnd([]);
    await onTestRunStart();

    // Act
    await onTestRunEnd([]);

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
