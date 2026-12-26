import { type ShownWords, shownWords } from "dalbo-brands";
import {
  countedTypeSchema,
  type KeptTest,
  type TestsCompared,
  type TestsKeptSaid,
  type Weaker,
} from "./testsKept.contract.ts";

/** What's said of two lists compared: where there are fewer, each test gone, and each weaker (slice-047f). */

type Many = TestsCompared["moved"];
type Landings = Parameters<TestsKeptSaid>[1];
type Counts = NonNullable<Parameters<TestsKeptSaid>[2]>;

const shown = (many: Many) => many.toLocaleString("en");
const summary = ({ gone, moved, added, weaker }: TestsCompared) => {
  const lost = gone.reduce((sum, { tests }) => sum + tests.length, 0);
  return `tests-kept: ${shown(added)} added, ${shown(lost)} gone, ${shown(moved)} moved, ${shown(weaker.length)} weaker`;
};
const fewerLines = ({ fewer }: TestsCompared) =>
  fewer.map(
    ({ place, type, by }) =>
      `tests-kept: ${shown(by)} fewer ${type} ${by === 1 ? "test" : "tests"} in ${place}`,
  );
const goneLines = ({ gone }: TestsCompared, landings: Landings) =>
  gone.flatMap(({ file, tests }) => [
    ...[...Map.groupBy(tests, ({ name }) => name)].map(
      ([name, all]) =>
        `  gone from ${file}: ${name}${all.length === 1 ? "" : `, ${shown(all.length)} of them`}`,
    ),
    ...(landings.get(file) ?? []).map(
      ({ subject, commit }) => `    changed by ${subject}, ${commit.slice(0, 8)}`,
    ),
  ]);

const levelSaid = ({ type, runs, setup }: KeptTest) => `${type}, ${runs}, on ${setup}`;
const weakerLine = ({ was, now }: Weaker) => {
  const to = was.file === now.file ? "" : `, now in ${now.file}`;
  return `  weaker in ${was.file}: ${was.test.name}${to}: was ${levelSaid(was.test)}; is ${levelSaid(now.test)}`;
};

/** Each type a place had or has, then and now. */
const countLines = (counts: Counts) =>
  [...counts].flatMap(([place, { was, now }]) =>
    countedTypeSchema.options
      .filter((type) => was[type] + now[type] > 0)
      .map((type) => `  ${place}: ${type} ${shown(was[type])}, now ${shown(now[type])}`),
  );

export const testsKeptSaid: TestsKeptSaid = (compared, landings, counts) => {
  const lines: readonly ShownWords[] = [
    summary(compared),
    ...fewerLines(compared),
    ...goneLines(compared, landings),
    ...compared.weaker.map((each) => weakerLine(each)),
    ...(counts === null ? [] : countLines(counts)),
  ].map((line) => shownWords(line));
  return { lines, exit: compared.fewer.length === 0 ? 0 : 1 };
};
