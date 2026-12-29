import { type ShownWords, shownWords } from "dalbo-brands";
import { overAll } from "#src/scenarioTimes/compared.ts";
import { PARTS } from "./parts.ts";
import type {
  LandingTimes,
  ScenarioTimed,
  Stretch,
} from "#src/scenarioTimes/scenarioTimes.contract.ts";

/** What `pnpm scenarios:times` says of one run: where its time went. It ranks nothing: what's slow is looked for in what's kept, over time (slice-031i, Design 6). */

type Ms = Stretch["ms"];
interface Row {
  readonly name: ShownWords;
  readonly ms: Ms;
}

const added = (each: readonly Ms[]): Ms => each.reduce<Ms>((sum, ms) => sum + ms, 0);
const tookIn = (scenarios: readonly ScenarioTimed[]) =>
  added(scenarios.map((one) => overAll(one, "ms")));

const seconds = (ms: Ms) => `${(ms / 1000).toFixed(1)} s`.padStart(10);
const share = (ms: Ms, whole: Ms) => `${Math.round((100 * ms) / Math.max(1, whole))}%`.padStart(5);
/** A line a row, with its share of the whole; none for what took no time. */
const shared = (rows: readonly Row[], whole: Ms): readonly ShownWords[] =>
  rows
    .filter(({ ms }) => ms > 0)
    .map(({ name, ms }) => shownWords(`${seconds(ms)}${share(ms, whole)}  ${name}`));

const stretchRows = (scenarios: readonly ScenarioTimed[]): readonly Row[] => [
  { name: shownWords("setting up"), ms: added(scenarios.map((one) => one.settingUp.ms)) },
  { name: shownWords("what's tested"), ms: added(scenarios.map((one) => one.tested.ms)) },
  { name: shownWords("stores looked at"), ms: added(scenarios.map((one) => one.lookedAt.ms)) },
  { name: shownWords("clearing away"), ms: added(scenarios.map((one) => one.clearingAway.ms)) },
];
const partRows = (scenarios: readonly ScenarioTimed[]): readonly Row[] =>
  PARTS.map(([part, name]) => ({ name, ms: added(scenarios.map((one) => overAll(one, part))) }));

/** The scenarios of one feature, or of one set of stores, together. */
const rowsBy = (scenarios: readonly ScenarioTimed[], of: "feature" | "ranIn"): readonly Row[] =>
  [...Map.groupBy(scenarios, (one) => one[of])].map(([name, each]) => ({
    name: shownWords(`${name}, ${String(each.length)}`),
    ms: tookIn(each),
  }));

const under = (title: ShownWords, lines: readonly ShownWords[]): readonly ShownWords[] =>
  lines.length === 0 ? [] : [shownWords(""), title, ...lines];

/** A command's whole time, two at once in it twice, so with no share of the scenarios'. */
const commandLine = ({ command, times, ms, inSettingUp }: LandingTimes["commands"][number]) =>
  shownWords(
    `${seconds(ms)}  ${command}, ${String(times)} times; ${seconds(inSettingUp.ms).trim()} of it setting up`,
  );
const stepLine = ({ step, times, ms }: LandingTimes["steps"][number]) =>
  shownWords(`${seconds(ms)}  ${step}, ${String(times)} times`);

/** The commands and the steps, over every scenario. */
const ranLines = ({ commands, steps }: Omit<LandingTimes, "commit">) => [
  ...under(
    shownWords("by dalbo's command, each run whole:"),
    commands.map((one) => commandLine(one)),
  ),
  ...under(
    shownWords("by step:"),
    steps.map((one) => stepLine(one)),
  ),
];

/** How far the times can be gone by: what a step held, and what no part has. */
const aboutLine = (scenarios: readonly ScenarioTimed[]): ShownWords => {
  const held = scenarios.filter(({ heldOnPurpose }) => heldOnPurpose).length;
  const notTold = scenarios.filter((one) => overAll(one, "notTold") > overAll(one, "ms") / 10);
  return shownWords(
    `hold a dalbo on purpose: ${String(held)}; more than a tenth not told: ${String(notTold.length)}`,
  );
};

/** Beside the parts: how often a program was started, and how long each had a core for and wanted one from when it began, Node's loading before that not in it. */
const coreLine = (scenarios: readonly ScenarioTimed[]): ShownWords => {
  const over = (of: keyof Stretch) => added(scenarios.map((one) => overAll(one, of)));
  return shownWords(
    `programs started: ${String(over("starts"))}; once started, they had a core for ${seconds(over("hadCore")).trim()}, and wanted one for ${seconds(over("wantedCore")).trim()}`,
  );
};

export const toldTogether = (run: Omit<LandingTimes, "commit">): readonly ShownWords[] => {
  const { scenarios, loading } = run;
  const whole = tookIn(scenarios);
  return [
    shownWords(`scenarios: ${String(scenarios.length)}, ${seconds(whole).trim()} in all`),
    aboutLine(scenarios),
    coreLine(scenarios),
    shownWords(
      `and loading the features and their steps, ${seconds(loading).trim()}, in none of them`,
    ),
    ...under(shownWords("by stretch:"), shared(stretchRows(scenarios), whole)),
    ...under(shownWords("by part:"), shared(partRows(scenarios), whole)),
    ...under(shownWords("by set of stores:"), shared(rowsBy(scenarios, "ranIn"), whole)),
    ...under(shownWords("by feature:"), shared(rowsBy(scenarios, "feature"), whole)),
    ...ranLines(run),
  ];
};
