import { type ShownWords, shownWords } from "dalbo-brands";
import { overAll } from "./compared.ts";
import type { LandingTimes, ScenarioTimed, Stretch } from "./scenarioTimes.contract.ts";

/** What `pnpm scenarios:times` says of one run: where its time went, the longest first (slice-031i, Design 6). */

type Ms = Stretch["ms"];
interface Row {
  readonly name: ShownWords;
  readonly ms: Ms;
}

const PARTS: readonly (readonly [part: keyof Stretch, name: ShownWords])[] = [
  ["starting", shownWords("starting: Node, and our code loaded")],
  ["inStores", shownWords("in the stores")],
  ["ownWork", shownWords("the commands' own work")],
  ["inPrograms", shownWords("in programs, as git")],
  ["waitingForLocks", shownWords("waiting for locks")],
  ["ending", shownWords("ending")],
  ["testsOwn", shownWords("the tests' own")],
  ["notSaid", shownWords("not said, by a command killed or a program that isn't dalbo's")],
  ["notTold", shownWords("not told")],
];
const LONGEST = 20;

const added = (each: readonly Ms[]): Ms => each.reduce<Ms>((sum, ms) => sum + ms, 0);
const tookIn = (scenarios: readonly ScenarioTimed[]) =>
  added(scenarios.map((one) => overAll(one, "ms")));

const seconds = (ms: Ms) => `${(ms / 1000).toFixed(1)} s`.padStart(10);
const share = (ms: Ms, whole: Ms) => `${Math.round((100 * ms) / Math.max(1, whole))}%`.padStart(5);
/** A line a row, the longest first, with its share of the whole; none for what took no time. */
const shared = (rows: readonly Row[], whole: Ms): readonly ShownWords[] =>
  rows
    .filter(({ ms }) => ms > 0)
    .toSorted((a, b) => b.ms - a.ms)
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

const named = ({ feature, scenario }: ScenarioTimed) => `${feature}: ${scenario}`;
/** Where more than a tenth of its time is in no part, its line says so. */
const longestLine = (one: ScenarioTimed): ShownWords => {
  const [ms, notTold] = [overAll(one, "ms"), overAll(one, "notTold")];
  const beside = notTold > ms / 10 ? `; ${seconds(notTold).trim()} of it not told` : "";
  return shownWords(
    `${seconds(ms)}  ${named(one)}, ${one.ranIn}, programs started: ${String(overAll(one, "starts"))}${beside}`,
  );
};
const byLength = (scenarios: readonly ScenarioTimed[]) =>
  scenarios.toSorted((a, b) => overAll(b, "ms") - overAll(a, "ms"));

/** How much longer a scenario takes on the set it's longest on than on its shortest: none for one on a single set. */
const apartRows = (scenarios: readonly ScenarioTimed[]): readonly Row[] =>
  [...Map.groupBy(scenarios, (one) => named(one)).values()].flatMap((each) => {
    const inOrder = byLength(each);
    const [longest, shortest] = [inOrder[0], inOrder.at(-1)];
    return longest === undefined || shortest === undefined || longest === shortest
      ? []
      : [
          {
            name: shownWords(
              `${named(longest)}: longer on ${longest.ranIn} than on ${shortest.ranIn}`,
            ),
            ms: overAll(longest, "ms") - overAll(shortest, "ms"),
          },
        ];
  });

const under = (title: ShownWords, lines: readonly ShownWords[]): readonly ShownWords[] =>
  lines.length === 0 ? [] : [shownWords(""), title, ...lines];

export const toldTogether = ({
  scenarios,
  loading,
}: Pick<LandingTimes, "scenarios" | "loading">): readonly ShownWords[] => {
  const whole = tookIn(scenarios);
  const free = scenarios.filter(({ heldOnPurpose }) => !heldOnPurpose);
  const held = scenarios.length - free.length;
  const apart = apartRows(free).toSorted((a, b) => b.ms - a.ms);
  return [
    shownWords(`scenarios: ${String(scenarios.length)}, ${seconds(whole).trim()} in all`),
    shownWords(
      `and loading the features and their steps, ${seconds(loading).trim()}, in none of them`,
    ),
    ...under(shownWords("by stretch:"), shared(stretchRows(scenarios), whole)),
    ...under(shownWords("by part:"), shared(partRows(scenarios), whole)),
    ...under(shownWords("by set of stores:"), shared(rowsBy(scenarios, "ranIn"), whole)),
    ...under(shownWords("by feature:"), shared(rowsBy(scenarios, "feature"), whole)),
    ...under(
      shownWords(`the longest, but ${String(held)} that hold a dalbo on purpose:`),
      byLength(free)
        .slice(0, LONGEST)
        .map((one) => longestLine(one)),
    ),
    ...under(
      shownWords("furthest apart by set of stores:"),
      apart.slice(0, LONGEST).map(({ name, ms }) => shownWords(`${seconds(ms)}  ${name}`)),
    ),
  ];
};
