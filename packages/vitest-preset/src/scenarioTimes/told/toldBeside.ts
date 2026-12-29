import { type ShownWords, shownWords } from "dalbo-brands";
import { compared, overAll } from "#src/scenarioTimes/compared.ts";
import { PARTS } from "./parts.ts";
import type {
  LandingTimes,
  ScenarioTimed,
  Stretch,
  ToldOfScenario,
} from "#src/scenarioTimes/scenarioTimes.contract.ts";

/** What `pnpm scenarios:times --between` says of two runs: what each has that the other hasn't, then each time in the one and in the other. It judges none (slice-031i, Design 7). */

type Ms = Stretch["ms"];
/** One thing's time in each of two runs, nothing where a run hasn't it. */
interface Beside {
  readonly name: ShownWords;
  readonly was: Ms;
  readonly now: Ms;
}
const NO_OTHER = shownWords("no scenario starts dalbo more times, is new or is gone");

const seconds = (ms: Ms) => `${(ms / 1000).toFixed(1)} s`;
/** Those that aren't the same in both, each from what to what, in the order they're given. */
const besideLines = (title: ShownWords, all: readonly Beside[]): readonly ShownWords[] => {
  const lines = all
    .filter(({ was, now }) => was !== now)
    .map(({ name, was, now }) =>
      shownWords(`${seconds(was).padStart(10)} -> ${seconds(now).padStart(9)}  ${name}`),
    );
  return lines.length === 0 ? [] : [shownWords(""), title, ...lines];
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
    case "new":
      return shownWords(`${nameOf(told)}: new`);
    case "gone":
      return shownWords(`${nameOf(told)}: gone`);
  }
};

/** How busy the computer was, and how many scenarios ran at once: what the times are read beside. */
export const loadWords = ({ ranWith }: Pick<LandingTimes, "ranWith">): ShownWords =>
  shownWords(
    `${ranWith.loadAsItBegan.toFixed(0)} to ${ranWith.loadAsItEnded.toFixed(0)}, with ${String(ranWith.workers)} workers`,
  );

/** The second run beside the first: what each has, then the clock's. */
export const toldBeside = (now: LandingTimes, was: LandingTimes): readonly ShownWords[] => {
  const { told, timesAsLong } = compared(now, was);
  return [
    shownWords(`${now.commit.slice(0, 9)} beside ${was.commit.slice(0, 9)}`),
    ...(told.length === 0 ? [NO_OTHER] : told.map((one) => toldLine(one))),
    // The middle one, which one scenario by itself doesn't move.
    shownWords(
      `the middle scenario took ${timesAsLong.toFixed(1)} times as long; the load was ${loadWords(now)}, where it was ${loadWords(was)}`,
    ),
    ...besideLines(shownWords("by part:"), beside(byPart(was), byPart(now))),
    ...besideLines(shownWords("by feature:"), beside(byFeature(was), byFeature(now))),
    ...besideLines(shownWords("by dalbo's command:"), beside(byCommand(was), byCommand(now))),
  ];
};
