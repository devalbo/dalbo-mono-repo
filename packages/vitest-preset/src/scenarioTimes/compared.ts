import {
  type Compare,
  type Compared,
  comparedSchema,
  type ScenarioTimed,
  type Stretch,
  type ToldOfScenario,
  toldOfScenarioSchema,
} from "./scenarioTimes.contract.ts";

/** Two runs' scenarios beside each other (slice-031i, Design 7). */

const stretchesIn = ({ settingUp, tested, lookedAt, clearingAway }: ScenarioTimed) => [
  settingUp,
  tested,
  lookedAt,
  clearingAway,
];
/** One number of a scenario's, over all its stretches. */
export const overAll = (scenario: ScenarioTimed, of: keyof Stretch): Stretch["ms"] =>
  stretchesIn(scenario).reduce<Stretch["ms"]>((sum, stretch) => sum + stretch[of], 0);

/** A scenario is one on one set of stores, by its feature and what it's known by. */
const keyOf = ({ feature, scenario, ranIn }: ScenarioTimed) =>
  JSON.stringify([feature, scenario, ranIn]);
const whereOf = ({ feature, scenario, ranIn }: ScenarioTimed) => ({ feature, scenario, ranIn });

/** A scenario that started dalbo another number of times than it did, more or fewer. */
const toldOfBoth = (now: ScenarioTimed, was: ScenarioTimed): readonly ToldOfScenario[] => {
  const [starts, were] = [overAll(now, "starts"), overAll(was, "starts")];
  return starts === were
    ? []
    : [toldOfScenarioSchema.parse({ is: "other-starts", ...whereOf(now), starts, were })];
};

/** The middle one; 1 where there's none to say. */
const middleOf = (each: readonly Compared["timesAsLong"][]) =>
  each.toSorted((a, b) => a - b)[Math.floor(each.length / 2)] ?? 1;

export const compared: Compare = (now, was) => {
  const before = new Map(was.scenarios.map((one) => [keyOf(one), one]));
  const after = new Set(now.scenarios.map((one) => keyOf(one)));
  const both = now.scenarios.flatMap((one) => {
    const earlier = before.get(keyOf(one));
    return earlier === undefined ? [] : [{ one, earlier }];
  });
  const isNew = now.scenarios.filter((one) => !before.has(keyOf(one)));
  const isGone = was.scenarios.filter((one) => !after.has(keyOf(one)));
  return comparedSchema.parse({
    told: [
      ...both.flatMap(({ one, earlier }) => toldOfBoth(one, earlier)),
      ...isNew.map((one) => ({ is: "new", ...whereOf(one) })),
      ...isGone.map((one) => ({ is: "gone", ...whereOf(one) })),
    ],
    timesAsLong: middleOf(
      both.map(
        ({ one, earlier }) => Math.max(1, overAll(one, "ms")) / Math.max(1, overAll(earlier, "ms")),
      ),
    ),
  });
};
