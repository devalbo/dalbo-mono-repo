import { shownWords } from "dalbo-brands";
import { stepTold } from "#src/adapters/timings/ownTimes.ts";
import { momentSchema, type StepDone } from "#src/recording/trouble/trouble.contract.ts";
import type { StepKind } from "#src/recording/usage/commandTimes.contract.ts";
import type { Ms } from "./ran.ts";

/** Steps a command does, by the clock it's given (slice-031i). */

export const step = (kind: StepKind, from: Ms, to: Ms): StepDone => ({
  step: shownWords(kind),
  kind,
  inside: null,
  through: null,
  ended: true,
  from: momentSchema.parse(from),
  to: momentSchema.parse(to),
});

/** A command that does one thing, in a store for 30 ms. */
export const inAStore = (): void => {
  stepTold(step("store", 1010, 1040));
};
