import { quickRunSchema, type QuickRun, type TaskRan } from "#src/quick/quick.contract.ts";
import { packageChanges, runsIn, type Sums, tookBefore } from "#src/quick/runs.ts";
import { quickSaid } from "#src/quick/said.ts";
import { tasksToRun } from "#src/quick/tasks.ts";
import { coverageIn, notRunOf, notTold, sumsNow, testsIn } from "./counted.ts";
import { runEdited } from "./edited.ts";
import { names, textOf, usersOf, withContract } from "./given.ts";
import type { askedOf, lookedAt } from "./looked.ts";
import { moon } from "./runs.ts";

/** A quick run's tasks run, and what's said of them (slice-031g). */

interface Ran {
  readonly byMoon: readonly TaskRan[];
  readonly byEdit: readonly TaskRan[];
  /** moon's own report of each of its runs. */
  readonly reports: readonly Awaited<ReturnType<typeof moon>>["report"][];
}

/** The tasks, those of a package somebody named afresh and first; the edited tests beside them. */
export const ranOf = async (
  asked: ReturnType<typeof askedOf>,
  edited: QuickRun["edited"],
  checks: Parameters<typeof tasksToRun>[2],
): Promise<Ran> => {
  const tasks = tasksToRun(names.placesNow, withContract, checks);
  const afresh = tasks.filter((task) =>
    asked.some(({ folder }) => task === `${folder}:quick-unit` || task === `${folder}:contract`),
  );
  const inMoon = async () => {
    const others = tasks.filter((task) => !afresh.includes(task));
    if (afresh.length === 0) {
      const all = await moon(others, []);
      return [all];
    }
    const forced = await moon(afresh, ["--force"]);
    const rest = await moon(others, []);
    return [forced, rest];
  };
  const [moons, byEdit] = await Promise.all([inMoon(), runEdited(edited)]);
  return {
    byMoon: moons.flatMap(({ tasks: those }) => those),
    byEdit,
    reports: moons.map(({ report }) => report),
  };
};

interface SaidOfRun extends ReturnType<typeof quickSaid> {
  readonly sums: Sums;
}
export const saidOf = (
  looked: Awaited<ReturnType<typeof lookedAt>>,
  { byMoon, byEdit }: Pick<Ran, "byMoon" | "byEdit">,
  took: QuickRun["took"],
): SaidOfRun => {
  const { changed, edited, notLookedAt, noTestFor, spans } = looked;
  const scenarios = testsIn(byMoon, "scenarios-quick", "scenarios-quick");
  const sums = sumsNow();
  const before = runsIn(textOf(".check/numbers/quick-runs.jsonl"));
  const run = quickRunSchema.parse({
    changes: packageChanges(changed, { usedBy: usersOf, now: sums, runs: before }),
    tasks: [...byMoon, ...byEdit],
    unitTests: testsIn(byMoon, "quick-unit", "unit"),
    scenarios,
    edited,
    notLookedAt,
    noTestFor,
    coverage: coverageIn(byMoon),
    notRun: notRunOf(spans, scenarios),
    took,
    notTold: notTold(),
  });
  return { ...quickSaid(run, tookBefore(before, changed)), sums };
};
