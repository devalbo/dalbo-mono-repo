import { type ScenarioWatched, stepWords, timesTold } from "dalbo-vitest-preset";
import { After, Before } from "quickpickle";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { scenarioBegins } from "#tests/helpers/sets/programTimes.ts";

/**
 * Where each scenario's time goes, by quickpickle's own hooks (slice-031i, Design 4), in a run of the whole scenarios alone. The first hook of
 * all and the last, so what the others do is in its time.
 */

/** quickpickle says which it is as the step begins, though its types don't: an `And` is what it follows. */
const WHEN = z.object({ stepType: z.literal("Action") });
const isWhen = ({ info }: Readonly<Pick<Scenario, "info">>) => WHEN.safeParse(info).success;

const watching = new WeakMap<Scenario, ScenarioWatched>();
const stepEnds = new WeakMap<Scenario, () => void>();

Before({
  weight: -10,
  f: (world: Scenario) => {
    const watched = scenarioBegins();
    if (watched !== null) watching.set(world, watched);
    return Promise.resolve();
  },
});

/** Called as each step begins, by the one hook there is for that: the step before has ended. */
export const stepBegins = (world: Scenario): void => {
  stepEnds.get(world)?.();
  const step = stepWords(world.info.step ?? "a step with no words");
  const ends = watching.get(world)?.step({ step, isWhen: isWhen(world) });
  if (ends !== undefined) stepEnds.set(world, ends);
};

// Before any other `After`: the last step has ended.
After({
  weight: -10,
  f: (world: Scenario) => {
    stepEnds.get(world)?.();
    return Promise.resolve();
  },
});

// Its folder is taken away by an `After` of no weight, and its stores are compared by one of 1.
After({
  weight: 0.5,
  f: (world: Scenario) => {
    watching.get(world)?.looks();
    return Promise.resolve();
  },
});

After({
  weight: 10,
  f: (world: Scenario) => {
    const watched = watching.get(world);
    if (watched !== undefined) timesTold(world.context, watched.ends());
    return Promise.resolve();
  },
});
