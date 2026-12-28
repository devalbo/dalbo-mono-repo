import { counted, type Inferred } from "dalbo-brands";
import { durationMsSchema } from "dalbo-facts";
import { z } from "zod";
import type { Hold, Step } from "./trouble.contract.ts";

/** Where a hold's time went, by when each step began and ended (slice-033d, Design 4). */

/** A moment by the command's own clock, which only goes forward: ms, and parts of one. */
export const momentSchema = counted("a moment by a command's clock, in ms", z.number());
export type Moment = Inferred<typeof momentSchema>;

/** From one moment to another. */
export interface Stretch {
  readonly from: Moment;
  readonly to: Moment;
}

/** A step, each time it was done: what it was, the step it was done in, and how much it went through. */
export interface StepDone extends Stretch, Pick<Step, "step" | "inside" | "through"> {}

/** The stretches that overlap or meet made one, in order, so none is counted twice. */
const joined = (stretches: readonly Stretch[]): readonly Stretch[] => {
  const apart: Stretch[] = [];
  for (const next of stretches.toSorted((one, other) => one.from - other.from)) {
    const last = apart.at(-1);
    if (last === undefined || next.from > last.to) apart.push(next);
    else apart.splice(-1, 1, { from: last.from, to: next.to > last.to ? next.to : last.to });
  }
  return apart;
};

/** The time that at least one of them was going, in whole ms. */
const goingFor = (stretches: readonly Stretch[]): Step["ms"] =>
  durationMsSchema.parse(
    Math.floor(joined(stretches).reduce((sum, { from, to }) => sum + (to - from), 0)),
  );

/** The parts of them that are in `whole`. */
const within = (whole: Stretch, stretches: readonly Stretch[]): readonly Stretch[] =>
  stretches
    .map(({ from, to }) => ({
      from: from > whole.from ? from : whole.from,
      to: to < whole.to ? to : whole.to,
    }))
    .filter(({ from, to }) => to > from);

/** The time in `whole` that no step covers: what's between them, found by its ends, so it's never less than none. */
export const inNoStep = (whole: Stretch, steps: readonly Stretch[]): Hold["inNoStepMs"] => {
  const covered = joined(within(whole, steps));
  const starts = [...covered.map(({ from }) => from), whole.to];
  const ends = [whole.from, ...covered.map(({ to }) => to)];
  const between = starts.reduce((sum, start, at) => sum + (start - (ends[at] ?? start)), 0);
  return durationMsSchema.parse(Math.floor(between));
};

/** One row for each step and the step it was in: how many times, how long at least one was going, and all it went through. */
export const stepsOf = (done: readonly StepDone[]): readonly Step[] => {
  const byStep = Map.groupBy(done, ({ step, inside }) => JSON.stringify([step, inside]));
  return [...byStep.values()].flatMap((times) => {
    const [first] = times;
    if (first === undefined) return [];
    const counts = times.flatMap(({ through }) => (through === null ? [] : [through]));
    return [
      {
        step: first.step,
        inside: first.inside,
        times: times.length,
        ms: goingFor(times),
        through: counts.length === 0 ? null : counts.reduce((sum, count) => sum + count, 0),
      },
    ];
  });
};
