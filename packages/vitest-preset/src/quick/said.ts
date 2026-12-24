import { type QuickRun, type QuickSaid, shownSchema } from "./quick.contract.ts";

/** What a quick run says (slice-031g, QUICK-04): never that it passed, and all it left out. */

const and = (names: readonly string[]): string =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
const many = (count: number, one: string): string => `${count} ${one}${count === 1 ? "" : "s"}`;
const seconds = (took: number): string => `${Math.round(took)} s`;

/** A task's package and its name, as moon has them: `facts:lint`. */
const partsOf = (task: QuickRun["tasks"][number]["task"]) => {
  const [where = "", name = ""] = task.split(":");
  return { where, name };
};
/** A package as moon names it: by its folder. */
const folderOf = (name: QuickRun["changes"][number]["package"]): string =>
  name.replace(/^dalbo-/u, "");

const changeLine = (change: QuickRun["changes"][number]): string => {
  if (change.usedBy.length === 0)
    return `quick: ${change.package}, which no other's unit tests use`;
  return change.what === "contract"
    ? `quick: ${change.package}, its contract changed, so what uses it is tested`
    : `quick: ${change.package}, internals only since it last passed`;
};

const usually = (before: Parameters<QuickSaid>[1]): readonly string[] => {
  if (before.length === 0) return [];
  const [least, most] = [Math.min(...before), Math.max(...before)].map((took) => Math.round(took));
  const range = least === most ? `${least} s` : `${least} to ${most} s`;
  return [`usually ${range} (${before.length === 1 ? "last run" : `last ${before.length} runs`})`];
};

const editedCount = ({ edited }: QuickRun): number =>
  edited.reduce((sum, one) => sum + (one.is === "scenarios" ? one.at.length : 1), 0);

/** The unit tests of what uses a package whose internals alone changed, but those that ran for a change of their own. */
const usersNotRun = ({ changes, tasks }: QuickRun): readonly string[] => {
  const ran = new Set(
    tasks
      .filter(({ how }) => how === "passed" || how === "failed")
      .map(({ task }) => partsOf(task))
      .filter(({ name }) => name === "quick-unit")
      .map(({ where }) => where),
  );
  return changes.flatMap(({ package: changed, what, usedBy }) => {
    const left = usedBy.filter((name) => !ran.has(folderOf(name)));
    if (what === "contract" || left.length === 0) return [];
    return [
      `not run: unit tests of ${and(left)}, which use${left.length === 1 ? "s" : ""} ${changed}`,
    ];
  });
};

const kindsNotRun = ({ notRun }: QuickRun): readonly string[] => {
  const kinds = new Map<string, number | null>();
  for (const { task, tests } of notRun) {
    const { name } = partsOf(task);
    kinds.set(name, tests === null ? (kinds.get(name) ?? null) : (kinds.get(name) ?? 0) + tests);
  }
  const said = [...kinds].map(([name, tests]) => (tests === null ? name : `${tests} ${name}`));
  return said.length === 0 ? [] : [`not run: ${said.join("; ")}`];
};

/** Each check taken from the cache, and of what: `contract` is no check, and unit tests of what uses a change are said above. */
const cached = ({ tasks }: QuickRun): readonly string[] => {
  const by = new Map<string, readonly string[]>();
  for (const { task, how } of tasks) {
    const { where, name } = partsOf(task);
    if (how === "cached" && name !== "contract") by.set(name, [...(by.get(name) ?? []), where]);
  }
  const said = [...by].map(([name, where]) => {
    if (where.length === 1 && where[0] === "root") return name;
    return `${name} of ${where.length > 2 ? `${where.length} packages` : and(where)}`;
  });
  return said.length === 0 ? [] : [`from the cache, not run now: ${said.join("; ")}`];
};

const resultLines = (run: QuickRun): readonly string[] => {
  const by = (how: QuickRun["tasks"][number]["how"]) =>
    run.tasks.filter((one) => one.how === how).map(({ task }) => task);
  const wrong = [
    ...by("failed").map((task) => `failed: ${task}`),
    ...by("not-started").map((task) => `couldn't be run: ${task}`),
    // moon skips one whose dependency failed.
    ...by("skipped").map((task) => `not run, by what failed: ${task}`),
  ];
  if (wrong.length > 0) return wrong;
  const ran = [
    many(run.unitTests, "unit test"),
    many(run.scenarios, "scenario"),
    ...(run.edited.length === 0 ? [] : [`${editedCount(run)} edited`]),
  ];
  return [`nothing failed in what ran, ${seconds(run.took)}: ${ran.join(", ")}`];
};

const exitOf = ({ tasks }: QuickRun): ReturnType<QuickSaid>["exit"] => {
  if (tasks.some(({ how }) => how === "failed")) return 1;
  return tasks.some(({ how }) => how === "not-started" || how === "skipped") ? 2 : 0;
};

const nothingToTest = ({ changes, edited, notLookedAt }: QuickRun): boolean =>
  changes.length + edited.length + notLookedAt.length === 0;

export const quickSaid: QuickSaid = (run, before) => {
  const { changes, notLookedAt, noTestFor, coverage } = run;
  const lines = [
    ...(nothingToTest(run) ? ["nothing here to test: documents alone"] : []),
    ...changes.map((change) => changeLine(change)),
    ...usually(before),
    ...resultLines(run),
    ...usersNotRun(run),
    ...kindsNotRun(run),
    ...cached(run),
    ...(notLookedAt.length === 0 ? [] : [`not looked at: ${and(notLookedAt)} changed`]),
    ...noTestFor.map((path) => `no test found for ${path}`),
    ...(coverage === null
      ? []
      : [
          `coverage ${coverage.percent}%${
            coverage.shortIn.length === 0 ? "" : `, short in ${and(coverage.shortIn)}`
          }`,
        ]),
    "pnpm check runs all of it",
  ];
  return { lines: lines.map((line) => shownSchema.parse(line)), exit: exitOf(run) };
};
