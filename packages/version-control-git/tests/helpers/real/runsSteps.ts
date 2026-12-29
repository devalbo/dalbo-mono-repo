import { type FileText, commitSchema, type Commit } from "dalbo-facts";
import {
  type DoSteps,
  programWordSchema,
  type StartStep,
  stepSaidFreeTextSchema,
} from "dalbo-version-control";
import type { Place } from "./place.ts";
import { repoIn, writes } from "./repo.ts";
import type { StepWord } from "./words.ts";

/** A start's steps run in their order, to the first that fails: a few lines of the suite's own, since what runs them for real is dalbo's (slice-066). */

const WELL = 0;
/** What a step said where it failed, or null. */
const failedBy = async (
  place: Place,
  step: StartStep,
  text: FileText,
): Promise<StepWord | null> => {
  if (step.does === "write") {
    writes(repoIn(place, step.at), step.path, text);
    return null;
  }
  const words = [step.program, ...step.words].map((word) => programWordSchema.parse(word));
  const given = { ...place.nextMinute(), ...step.given };
  const { code, stdout, stderr } = await place.startsWith(given)(words, step.at, null);
  return code === WELL ? null : `${stderr}${stdout}`.trim();
};

export const runsSteps =
  (place: Place, text: FileText, from: Commit): DoSteps =>
  async (steps) => {
    for (const step of steps) {
      const said = await failedBy(place, step, text);
      if (said !== null)
        return { is: "stopped", at: step.kind, said: stepSaidFreeTextSchema.parse(said) };
    }
    return { is: "ran", already: [], from: commitSchema.parse(from) };
  };
