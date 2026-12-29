import type { z } from "zod";
import {
  type LandingTimes,
  landingTimesSchema,
  type scenarioTimedSchema,
  type stretchSchema,
} from "#src/scenarioTimes/scenarioTimes.contract.ts";

/** Scenarios timed, for the tests of what's made of them (slice-031i). */

type StretchWritten = z.input<typeof stretchSchema>;
type Written = z.input<typeof scenarioTimedSchema>;

export const NONE: StretchWritten = {
  ms: 0,
  waitingForLocks: 0,
  inPrograms: 0,
  inStores: 0,
  ownWork: 0,
  starting: 0,
  ending: 0,
  notSaid: 0,
  testsOwn: 0,
  notTold: 0,
  starts: 0,
  hadCore: 0,
  wantedCore: 0,
};
export const COMMIT = "cf563f06b3f3b9f1eb57a8a4158e406c79df1981";

type Landing = z.input<typeof landingTimesSchema>;
/** A landing with nothing in it but what's said. */
export const landingWith = (more: Partial<Landing>): LandingTimes =>
  landingTimesSchema.parse({
    commit: COMMIT,
    loading: 4200,
    ranWith: { loadAsItBegan: 4.2, loadAsItEnded: 11, workers: 9 },
    scenarios: [],
    commands: [],
    steps: [],
    ...more,
  });

/** A scenario of `start.feature` with nothing in it but what's said. */
export const timed = (scenario: Written["scenario"], more?: Partial<Written>): Written => ({
  feature: "docs/dalbo/features/start.feature",
  scenario,
  ranIn: "scenarios-on-evolu-store",
  heldOnPurpose: false,
  settingUp: NONE,
  tested: NONE,
  lookedAt: NONE,
  clearingAway: NONE,
  ...more,
});

export const landing = (...scenarios: readonly Written[]): LandingTimes =>
  landingWith({ scenarios: [...scenarios] });
