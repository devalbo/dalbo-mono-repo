import { z } from "zod";
import { type TestFileText, testFileTextSchema } from "#src/tags/tags.contract.ts";
import {
  type LandingTimes,
  landingTimesSchema,
  scenarioTimedSchema,
  stretchSchema,
} from "./scenarioTimes.contract.ts";

/** `scenario-times.json` as it's kept (slice-031i, Design 6): each scenario a list, and the names once, at the top. */

const NUMBERS = stretchSchema.keyof().options;
const STRETCHES = scenarioTimedSchema
  .keyof()
  .extract(["settingUp", "tested", "lookedAt", "clearingAway"]).options;

const rowSchema = z.tuple([
  scenarioTimedSchema.shape.feature,
  scenarioTimedSchema.shape.scenario,
  scenarioTimedSchema.shape.ranIn,
  scenarioTimedSchema.shape.heldOnPurpose,
  z.array(z.array(stretchSchema.shape.ms)),
]);
const keptSchema = z.strictObject({
  commit: landingTimesSchema.shape.commit,
  loading: landingTimesSchema.shape.loading,
  /** What each of a scenario's lists is of, and each number in it, by the names of the day it was kept. */
  stretches: z.array(scenarioTimedSchema.keyof()),
  numbers: z.array(stretchSchema.keyof()),
  scenarios: z.array(rowSchema),
});

/** A line a scenario, so git shows which one changed. */
export const keptText = ({ commit, loading, scenarios }: LandingTimes): TestFileText => {
  const rows = scenarios.map((one) =>
    JSON.stringify([
      one.feature,
      one.scenario,
      one.ranIn,
      one.heldOnPurpose,
      STRETCHES.map((stretch) => NUMBERS.map((number) => one[stretch][number])),
    ]),
  );
  const top = JSON.stringify({ commit, loading, stretches: STRETCHES, numbers: NUMBERS });
  return testFileTextSchema.parse(`${top.slice(0, -1)},"scenarios":[\n${rows.join(",\n")}\n]}\n`);
};

/** What's kept, read; a throw where it isn't one, or has names there aren't. */
export const keptTimes = (text: TestFileText): LandingTimes => {
  const { commit, loading, stretches, numbers, scenarios } = keptSchema.parse(JSON.parse(text));
  return landingTimesSchema.parse({
    commit,
    loading,
    scenarios: scenarios.map(([feature, scenario, ranIn, heldOnPurpose, lists]) => ({
      feature,
      scenario,
      ranIn,
      heldOnPurpose,
      ...Object.fromEntries(
        stretches.map((stretch, at) => [
          stretch,
          Object.fromEntries(numbers.map((number, place) => [number, lists[at]?.[place]])),
        ]),
      ),
    })),
  });
};
