import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type ChangedPath,
  folderSchema,
  type PackageFolder,
  type PackageName,
  type QuickRun,
  type QuickSaid,
  testsSchema,
} from "./quick.contract.ts";

/** What a quick run says (slice-031g, QUICK-04): never that it passed, and all it left out. */

/** What a list is of: words, or what a package or a file goes by. */
type Named = ShownWords | ChangedPath | PackageFolder | PackageName;
const and = (names: readonly Named[]): ShownWords =>
  shownWords(
    names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`,
  );
const many = (count: QuickRun["unitTests"], one: "unit test" | "scenario"): ShownWords =>
  shownWords(`${count} ${one}${count === 1 ? "" : "s"}`);
const seconds = (took: QuickRun["took"]): ShownWords => shownWords(`${Math.round(took)} s`);

/** A task's package and its name, as moon has them: `facts:lint`. */
const partsOf = (task: QuickRun["tasks"][number]["task"]) => {
  const [where = "", name = ""] = task.split(":");
  return { where: folderSchema.parse(where), name: shownWords(name) };
};
type Parts = ReturnType<typeof partsOf>;
/** A package as moon names it: by its folder. */
const folderOf = (name: QuickRun["changes"][number]["package"]) =>
  folderSchema.parse(name.replace(/^dalbo-/u, ""));

const changeLine = (change: QuickRun["changes"][number]): ShownWords => {
  if (change.usedBy.length === 0)
    return shownWords(`quick: ${change.package}, which no other's unit tests use`);
  return shownWords(
    change.what === "contract"
      ? `quick: ${change.package}, its contract changed, so what uses it is tested`
      : `quick: ${change.package}, internals only since it last passed`,
  );
};

const usually = (before: Parameters<QuickSaid>[1]): readonly ShownWords[] => {
  if (before.length === 0) return [];
  const [least, most] = [Math.min(...before), Math.max(...before)].map((took) => Math.round(took));
  const range = least === most ? `${least} s` : `${least} to ${most} s`;
  const runs = before.length === 1 ? "last run" : `last ${before.length} runs`;
  return [shownWords(`usually ${range} (${runs})`)];
};

const editedCount = ({ edited }: QuickRun) =>
  edited.reduce((sum, one) => sum + (one.is === "scenarios" ? one.at.length : 1), 0);

/** The unit tests of what uses a package whose internals alone changed, but those that ran for a change of their own. */
const usersNotRun = ({ changes, tasks }: QuickRun): readonly ShownWords[] => {
  const ran = new Set(
    tasks
      .filter(({ how }) => how === "passed" || how === "failed")
      .map(({ task }) => partsOf(task))
      .filter(({ name }) => String(name) === "quick-unit")
      .map(({ where }) => where),
  );
  return changes.flatMap(({ package: changed, what, usedBy }) => {
    const left = usedBy.filter((name) => !ran.has(folderOf(name)));
    if (what === "contract" || left.length === 0) return [];
    const use = left.length === 1 ? "uses" : "use";
    return [shownWords(`not run: unit tests of ${and(left)}, which ${use} ${changed}`)];
  });
};

const kindsNotRun = ({ notRun }: QuickRun): readonly ShownWords[] => {
  const kinds = new Map<Parts["name"], QuickRun["notRun"][number]["tests"]>();
  for (const { task, tests } of notRun) {
    const { name } = partsOf(task);
    const before = kinds.get(name) ?? null;
    kinds.set(name, tests === null ? before : testsSchema.parse((before ?? 0) + tests));
  }
  const said = [...kinds].map(([name, tests]) => (tests === null ? name : `${tests} ${name}`));
  return said.length === 0 ? [] : [shownWords(`not run: ${said.join("; ")}`)];
};

/** Each check taken from the cache, and of what: `contract` is no check, and unit tests of what uses a change are said above. */
const cached = ({ tasks }: QuickRun): readonly ShownWords[] => {
  const by = new Map<Parts["name"], readonly Parts["where"][]>();
  for (const { task, how } of tasks) {
    const { where, name } = partsOf(task);
    if (how === "cached" && String(name) !== "contract")
      by.set(name, [...(by.get(name) ?? []), where]);
  }
  const said = [...by].map(([name, where]) => {
    if (where.length === 1 && String(where[0]) === "root") return name;
    return `${name} of ${where.length > 2 ? `${where.length} packages` : and(where)}`;
  });
  return said.length === 0 ? [] : [shownWords(`from the cache, not run now: ${said.join("; ")}`)];
};

const resultLines = (run: QuickRun): readonly ShownWords[] => {
  const by = (how: QuickRun["tasks"][number]["how"]) =>
    run.tasks.filter((one) => one.how === how).map(({ task }) => task);
  const wrong = [
    ...by("failed").map((task) => `failed: ${task}`),
    ...by("not-started").map((task) => `couldn't be run: ${task}`),
    // moon skips one whose dependency failed.
    ...by("skipped").map((task) => `not run, by what failed: ${task}`),
  ];
  if (wrong.length > 0) return wrong.map((line) => shownWords(line));
  const ran = [
    many(run.unitTests, "unit test"),
    many(run.scenarios, "scenario"),
    ...(run.edited.length === 0 ? [] : [`${editedCount(run)} edited`]),
  ];
  return [shownWords(`nothing failed in what ran, ${seconds(run.took)}: ${ran.join(", ")}`)];
};

const exitOf = ({ tasks }: QuickRun): ReturnType<QuickSaid>["exit"] => {
  if (tasks.some(({ how }) => how === "failed")) return 1;
  return tasks.some(({ how }) => how === "not-started" || how === "skipped") ? 2 : 0;
};

const nothingToTest = ({ changes, edited, notLookedAt }: QuickRun): boolean =>
  changes.length + edited.length + notLookedAt.length === 0;

export const quickSaid: QuickSaid = (run, before) => {
  const { changes, notLookedAt, noTestFor, notTold, coverage } = run;
  const lines = [
    ...(nothingToTest(run) ? ["nothing here to test: documents alone"] : []),
    ...changes.map((change) => changeLine(change)),
    ...notTold.map(
      (one) =>
        `${one.package}'s contract can't be told: ${one.why}; what uses it is tested at any change to it`,
    ),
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
  return { lines: lines.map((line) => shownWords(line)), exit: exitOf(run) };
};
