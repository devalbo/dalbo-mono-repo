import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import type { TestContext } from "vitest";
import type { TestCase, TestModule } from "vitest/node";
import { z } from "zod";
import { testFileTextSchema } from "#src/tags/tags.contract.ts";
import { type ParseScenarios, scenariosIn } from "./knownBy.ts";
import {
  featurePathSchema,
  landingTimesSchema,
  partMsSchema,
  ranInSchema,
  type ScenarioTimed,
} from "./scenarioTimes.contract.ts";
import { type Stretches, stretchesSchema } from "./watched.ts";

/** Every scenario's times, brought from the processes they ran in by Vitest, and written as the run ends (slice-031i, Design 6). */

const metaSchema = z.object({ scenarioStretches: stretchesSchema });

/** What a test's context gives, as far as this looks. */
interface OfATest {
  readonly task: { readonly meta: Readonly<TestContext["task"]["meta"]> };
}
/** Hooks loaded twice each watch for themselves, and one alone hears the steps: refused, or the last to tell would be believed. */
const notToldYetSchema = z.undefined({
  error: "a scenario's times were told twice: are its hooks loaded twice?",
});

/** Where a scenario's time went, put with its test as it ends: Vitest brings it to the reporter. */
export const stretchesTold = ({ task }: OfATest, scenarioStretches: Stretches): void => {
  notToldYetSchema.parse(Reflect.get(task.meta, "scenarioStretches"));
  Reflect.set(task.meta, "scenarioStretches", scenarioStretches);
};

/** A run's times, before it's known which commit they're kept for. */
export const runTimesSchema = landingTimesSchema.omit({ commit: true });
export type RunTimes = Inferred<typeof runTimesSchema>;

/** Where the times go, and the repo's root, which the features' paths are from. */
export const timesPathSchema = defaultBranded("ScenarioTimesPath", z.string().min(1)).schema();
export type TimesPath = Inferred<typeof timesPathSchema>;

/** What this looks at of a test file, and of each test in it. */
interface FeatureRan extends Pick<TestModule, "moduleId"> {
  readonly diagnostic: () => Pick<
    ReturnType<TestModule["diagnostic"]>,
    "collectDuration" | "setupDuration"
  >;
  readonly project: Pick<TestModule["project"], "name">;
  readonly children: { readonly allTests: () => Iterable<Pick<TestCase, "meta">> };
}

const timedIn = (
  root: TimesPath,
  parse: ParseScenarios,
  { moduleId, project, children }: FeatureRan,
): readonly ScenarioTimed[] => {
  const known = scenariosIn(testFileTextSchema.parse(readFileSync(moduleId, "utf8")), parse);
  const where = {
    feature: featurePathSchema.parse(relative(root, moduleId)),
    ranIn: ranInSchema.parse(project.name),
  };
  // Its tests are in the feature's own order, those left out of this set among them.
  return [...children.allTests()].flatMap((test, at) => {
    const { data } = metaSchema.safeParse(test.meta());
    const scenario = known[at];
    return data === undefined || scenario === undefined
      ? []
      : [{ ...where, scenario, ...data.scenarioStretches }];
  });
};

/** What Vitest calls of a reporter, as far as this one hears it. */
interface TimesReporter {
  readonly onTestRunStart: () => void;
  readonly onTestRunEnd: (features: Iterable<FeatureRan>) => void;
}

/** The last run's times are put away as one begins, so two are never mixed. A feature that a set leaves out whole is in no loading. */
export const scenarioTimesReporter = (
  root: TimesPath,
  file: TimesPath,
  parse: ParseScenarios,
): TimesReporter => ({
  onTestRunStart: () => {
    rmSync(file, { force: true });
  },
  onTestRunEnd: (features) => {
    const ran = [...features]
      .map((feature) => ({ feature, scenarios: timedIn(root, parse, feature) }))
      .filter(({ scenarios }) => scenarios.length > 0);
    const loading = ran.reduce((sum, { feature }) => {
      const { collectDuration, setupDuration } = feature.diagnostic();
      return sum + collectDuration + setupDuration;
    }, 0);
    const times: RunTimes = {
      scenarios: ran.flatMap(({ scenarios }) => scenarios),
      loading: partMsSchema.parse(Math.round(loading)),
    };
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify(times)}\n`);
  },
});
