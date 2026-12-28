import { durationMsSchema } from "dalbo-facts";
import type { Hold, HoldOf, Step, StepDone, Stretch } from "./trouble.contract.ts";

/** Where a hold's time went, by when each step began and ended (slice-033d, Design 4). */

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

/** How long at least one of them was going, in `whole` alone. */
export const timeIn = (whole: Stretch, stretches: readonly Stretch[]): Step["ms"] =>
  goingFor(within(whole, stretches));

/** The time in `whole` that no step covers: what's between them, found by its ends, so it's never less than none. */
const inNoStep = (whole: Stretch, steps: readonly Stretch[]): Hold["inNoStepMs"] => {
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

export const holdOf: HoldOf = ({ lock, since, waitedInsideMs, from, to }, steps) => ({
  lock,
  since,
  ms: durationMsSchema.parse(Math.floor(to - from)),
  waitedInsideMs,
  steps: [...stepsOf(steps)],
  inNoStepMs: inNoStep({ from, to }, steps),
});
