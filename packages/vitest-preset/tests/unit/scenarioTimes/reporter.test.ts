import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  partMsSchema,
  scenarioTimesReporter,
  scenarioWatched,
  stretchesTold,
  tempFolder,
  timesPathSchema,
} from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { ParseScenarios } from "#src/scenarioTimes/knownBy.ts";
import { runTimesSchema } from "#src/scenarioTimes/reporter.ts";

/** Every scenario's times, brought to one file as a run ends (slice-031i, Design 6). */

const parseTwo: ParseScenarios = () => ({
  feature: {
    children: [
      { scenario: { name: "one", tags: [], examples: [] } },
      { scenario: { name: "two", tags: [], examples: [] } },
    ],
  },
});

/** A repo with one feature in it, and where a run's times go. */
const repoWithOne = () => {
  const root = timesPathSchema.parse(tempFolder("dalbo-times-"));
  mkdirSync(join(root, "features"));
  writeFileSync(join(root, "features", "a.feature"), "Feature: a");
  return { root, file: timesPathSchema.parse(join(root, "numbers", "times.json")) };
};
type Reporter = ReturnType<typeof scenarioTimesReporter>;
type Feature = Parameters<Reporter["onTestRunEnd"]>[0] extends Iterable<infer One> ? One : never;

/** One that ran, with no time in it. */
const timed = () => {
  const task = { meta: {} };
  stretchesTold({ task }, scenarioWatched(() => partMsSchema.parse(0)).ends());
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
  runTimesSchema.parse(JSON.parse(readFileSync(file, "utf8")));

describe("a run of the scenarios, its times written as it ends", () => {
  it("has each scenario that ran, by its feature, its set and its own place among them all", () => {
    // Arrange
    const { root, file } = repoWithOne();
    const { onTestRunEnd } = scenarioTimesReporter(root, file, parseTwo);

    // Act
    onTestRunEnd([featureRan(root, [SKIPPED, TIMED]), featureRan(root, [SKIPPED, SKIPPED])]);

    // Assert
    const { scenarios, loading } = timesIn(file);
    expect(scenarios).toHaveLength(1);
    expect(scenarios).toMatchObject([
      { feature: "features/a.feature", scenario: "two", ranIn: "scenarios-on-sqlite-store" },
    ]);
    expect(loading).toBe(431);
  });

  it("leaves out a test that the feature has no scenario for", () => {
    // Arrange
    const { root, file } = repoWithOne();
    const { onTestRunEnd } = scenarioTimesReporter(root, file, parseTwo);

    // Act
    onTestRunEnd([featureRan(root, [SKIPPED, SKIPPED, TIMED])]);

    // Assert
    expect(timesIn(file)).toStrictEqual({ scenarios: [], loading: 0 });
  });

  it("puts the last run's away as it begins, so two are never mixed", () => {
    // Arrange
    const { root, file } = repoWithOne();
    const { onTestRunStart, onTestRunEnd } = scenarioTimesReporter(root, file, parseTwo);
    onTestRunEnd([]);

    // Act
    onTestRunStart();

    // Assert
    expect(existsSync(file)).toBe(false);
  });
});

describe("a scenario whose times are told twice", () => {
  it("is refused, as where its hooks are loaded twice", () => {
    // Arrange
    const { ends } = scenarioWatched(() => partMsSchema.parse(0));

    // Act
    const again = () => {
      stretchesTold({ task: TIMED }, ends());
    };

    // Assert
    expect(again).toThrow("told twice");
  });
});
