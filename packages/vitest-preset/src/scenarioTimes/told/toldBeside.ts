import { type ShownWords, shownWords } from "dalbo-brands";
import { comparedBy, overAll } from "#src/scenarioTimes/compared.ts";
import { mostCore } from "#src/scenarioTimes/moreCore.ts";
import { PARTS } from "./parts.ts";
import type {
  Compared,
  LandingTimes,
  ScenarioTimed,
  Stretch,
  ToldOfScenario,
} from "#src/scenarioTimes/scenarioTimes.contract.ts";

/** What `pnpm scenarios:times --between` says of two runs: the scenarios it names, then the times by the clock, which name nothing (slice-031i, Design 7). */

type Ms = Stretch["ms"];
/** One thing's time in each of two runs, nothing where a run hasn't it. */
interface Beside {
  readonly name: ShownWords;
  readonly was: Ms;
  readonly now: Ms;
}
const MOST = 20;
const NONE_NAMED = shownWords("no scenario starts more, has a core for longer, is new or is gone");

const seconds = (ms: Ms) => `${(ms / 1000).toFixed(1)} s`;
const moved = ({ was, now }: Beside) => Math.abs(now - was);
/** Those that moved most, each from what to what. */
const besideLines = (title: ShownWords, all: readonly Beside[]): readonly ShownWords[] => {
  const some = all.filter((one) => moved(one) > 0).toSorted((a, b) => moved(b) - moved(a));
  const lines = some
    .slice(0, MOST)
    .map(({ name, was, now }) =>
      shownWords(`${seconds(was).padStart(10)} -> ${seconds(now).padStart(9)}  ${name}`),
    );
  const more =
    some.length > MOST ? [shownWords(`and ${String(some.length - MOST)} that moved less`)] : [];
  return some.length === 0 ? [] : [shownWords(""), title, ...lines, ...more];
};

type Totals = ReadonlyMap<ShownWords, Ms>;
const beside = (was: Totals, now: Totals): readonly Beside[] =>
  [...new Set([...was.keys(), ...now.keys()])].map((name) => ({
    name,
    was: was.get(name) ?? 0,
    now: now.get(name) ?? 0,
  }));

const byPart = ({ scenarios }: LandingTimes): Totals =>
  new Map(
    PARTS.map(([part, name]) => [
      name,
      scenarios.reduce<Ms>((sum, one) => sum + overAll(one, part), 0),
    ]),
  );
const byFeature = ({ scenarios }: LandingTimes): Totals =>
  new Map(
    [...Map.groupBy(scenarios, ({ feature }) => feature)].map(([feature, each]) => [
      shownWords(feature),
      each.reduce<Ms>((sum, one) => sum + overAll(one, "ms"), 0),
    ]),
  );
const byCommand = ({ commands }: LandingTimes): Totals =>
  new Map(commands.map(({ command, ms }) => [shownWords(command), ms]));
const byStep = ({ steps }: LandingTimes): Totals =>
  new Map(steps.map(({ step, ms }) => [shownWords(step), ms]));

const nameOf = ({
  feature,
  scenario,
  ranIn,
}: Pick<ScenarioTimed, "feature" | "scenario" | "ranIn">) => `${feature}: ${scenario}, ${ranIn}`;
const toldLine = (told: ToldOfScenario): ShownWords => {
  switch (told.is) {
    case "more-starts":
      return shownWords(
        `${nameOf(told)}: programs started ${String(told.starts)}, where it was ${String(told.were)}`,
      );
    case "more-core":
      return shownWords(
        `${nameOf(told)}: ${seconds(told.hadCore)} with a core, where it was ${seconds(told.was)}`,
      );
    case "new":
      return shownWords(`${nameOf(told)}: new`);
    case "gone":
      return shownWords(`${nameOf(told)}: gone`);
  }
};

/** The middle scenario's, which one slow scenario doesn't move. */
const longerLine = ({ timesAsLong }: Compared): ShownWords => {
  const times = timesAsLong.toFixed(1);
  return shownWords(
    Number(times) > 1
      ? `every scenario took ${times} times as long: a busier computer, or slower code`
      : `the middle scenario took ${times} times as long`,
  );
};

/** The second run beside the first: what names a scenario, then the clock's. */
export const toldBeside = (now: LandingTimes, was: LandingTimes): readonly ShownWords[] => {
  const compared = comparedBy(mostCore)(now, was);
  const named = compared.told.map((told) => toldLine(told));
  return [
    shownWords(`${now.commit.slice(0, 9)} beside ${was.commit.slice(0, 9)}`),
    ...(named.length === 0 ? [NONE_NAMED] : named),
    longerLine(compared),
    ...besideLines(shownWords("by part:"), beside(byPart(was), byPart(now))),
    ...besideLines(shownWords("by feature:"), beside(byFeature(was), byFeature(now))),
    ...besideLines(shownWords("by dalbo's command:"), beside(byCommand(was), byCommand(now))),
    ...besideLines(shownWords("by step:"), beside(byStep(was), byStep(now))),
  ];
};
