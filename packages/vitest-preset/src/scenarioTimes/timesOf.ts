import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import type { TestCase, TestModule } from "vitest/node";
import { z } from "zod";
import { testFileTextSchema } from "#src/tags/tags.contract.ts";
import { type ParseScenarios, scenariosIn } from "./knownBy.ts";
import {
  featurePathSchema,
  type LandingTimes,
  landingTimesSchema,
  partMsSchema,
  ranInSchema,
  type ScenarioTimed,
} from "./scenarioTimes.contract.ts";
import { commandTotals, stepTotals } from "./totals.ts";
import { type ScenarioSaid, scenarioSaidSchema } from "./watched.ts";

/** What a whole run's features say of their times, put together as the run's (slice-031i, Design 6). */

const metaSchema = z.object({ scenarioTimes: scenarioSaidSchema });

/** Where the times go, and the repo's root, which the features' paths are from. */
export const timesPathSchema = defaultBranded("ScenarioTimesPath", z.string().min(1)).schema();
export type TimesPath = Inferred<typeof timesPathSchema>;

/** What this looks at of a test, and how it ended. */
interface TestRan extends Pick<TestCase, "meta"> {
  readonly result: () => Readonly<Pick<ReturnType<TestCase["result"]>, "state">>;
}
/** What this looks at of a test file, and of each test in it. */
export interface FeatureRan extends Pick<TestModule, "moduleId"> {
  readonly diagnostic: () => Pick<
    ReturnType<TestModule["diagnostic"]>,
    "collectDuration" | "setupDuration"
  >;
  readonly project: Pick<TestModule["project"], "name">;
  readonly children: { readonly allTests: () => Iterable<TestRan> };
}

/** One scenario's times, and what it says beside them, for the run's totals. */
interface TimedOne extends Pick<ScenarioSaid, "commands" | "steps"> {
  readonly scenario: ScenarioTimed;
}
const timedIn = (
  root: TimesPath,
  parse: ParseScenarios,
  { moduleId, project, children }: FeatureRan,
): readonly TimedOne[] => {
  const known = scenariosIn(testFileTextSchema.parse(readFileSync(moduleId, "utf8")), parse);
  const where = {
    feature: featurePathSchema.parse(relative(root, moduleId)),
    ranIn: ranInSchema.parse(project.name),
  };
  // Its tests are in the feature's own order, those left out of this set among them.
  return [...children.allTests()].flatMap((test, at) => {
    const { data } = metaSchema.safeParse(test.meta());
    const scenario = known[at];
    if (data === undefined || scenario === undefined) return [];
    // One that skipped itself partway, as on a store it isn't for, was run in part alone (cl-vk7/910).
    if (test.result().state === "skipped") return [];
    const { stretches, commands, steps } = data.scenarioTimes;
    return [{ scenario: { ...where, scenario, ...stretches }, commands, steps }];
  });
};

/** Loading every feature that ran, in ms: one that a set leaves out whole is in no loading. */
const loadingOf = (features: readonly FeatureRan[]) =>
  partMsSchema.parse(
    Math.round(
      features
        .map((feature) => feature.diagnostic())
        .reduce(
          (sum, { collectDuration, setupDuration }) => sum + collectDuration + setupDuration,
          0,
        ),
    ),
  );

/** What a run's features are read by: the repo's root, and what reads a feature's text. */
export interface ReadBy {
  readonly root: TimesPath;
  readonly parse: ParseScenarios;
}
/** The commit a run was at, and how busy the computer was. */
export type RanAt = Pick<LandingTimes, "commit" | "ranWith">;
export const timesOf = (
  { root, parse }: ReadBy,
  ran: RanAt,
  features: readonly FeatureRan[],
): LandingTimes => {
  const each = features
    .map((feature) => ({ feature, timed: timedIn(root, parse, feature) }))
    .filter(({ timed }) => timed.length > 0);
  const all = each.flatMap(({ timed }) => timed);
  return landingTimesSchema.parse({
    ...ran,
    loading: loadingOf(each.map(({ feature }) => feature)),
    scenarios: all.map(({ scenario }) => scenario),
    commands: commandTotals(all.flatMap(({ commands }) => commands)),
    steps: stepTotals(all.flatMap(({ steps }) => steps)),
  });
};
