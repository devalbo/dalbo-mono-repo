import { oneInSchema, type RulesOut, type StepFor } from "./daily.contract.ts";

/** Which step a seed kills before, and what a number of tries rules out (slice-031e, DAILY-01 and DAILY-02). */

export const stepFor: StepFor = (steps, seed) => {
  // Seed 0, which DALBO_SEED may be, is the last.
  const step = steps.at((seed - 1) % steps.length);
  if (step === undefined)
    throw new Error("the writer took no step, so there's none to kill before");
  return step;
};

/** A fault seen less often than this in a try is missed by chance more than 1 time in 20. */
const MISSED_AT_MOST = 0.05;

export const rulesOut: RulesOut = (tries) =>
  oneInSchema.parse(Math.floor(1 / (1 - MISSED_AT_MOST ** (1 / tries))));
