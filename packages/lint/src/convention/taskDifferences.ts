import { type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import type { ConventionFinding } from "./conventionFindings.ts";
import type {
  PackageTask,
  SharedTask,
  TaskDifference,
  TaskDifferences,
  TaskRuns,
} from "./conventions.contract.ts";

/** Which package runs a shared task otherwise, or hasn't it (slice-023f, Design 9): worked out from the facts, the same for every runner. */

/** What most of them run, or null where no way is more packages' than any other. */
const mostOf = (tasks: readonly PackageTask[]): TaskRuns | null => {
  const ways = [...Map.groupBy(tasks, ({ runs }) => runs)].toSorted(
    ([, one], [, other]) => other.length - one.length,
  );
  const [first, second] = ways;
  return first === undefined || first[1].length === second?.[1].length ? null : first[0];
};

const differencesOf = (
  folders: readonly FilePath[],
  { task, in: where }: SharedTask,
  tasks: readonly PackageTask[],
): readonly TaskDifference[] => {
  const having = tasks.filter((each) => each.task === task && folders.includes(each.folder));
  const most = mostOf(having);
  const without = folders.filter((folder) => !having.some((each) => each.folder === folder));
  return [
    ...(where === "every"
      ? without.map((folder): TaskDifference => ({ is: "not-there", folder, task }))
      : []),
    ...having
      .filter(({ runs }) => runs !== most)
      .map(({ folder, runs }): TaskDifference => ({
        is: "runs-otherwise",
        folder,
        task,
        runs,
        most,
      })),
  ];
};

export const taskDifferences: TaskDifferences = (folders, shared, tasks) =>
  shared.flatMap((each) => differencesOf(folders, each, tasks));

const wordsOf = (differs: TaskDifference) => {
  if (differs.is === "not-there") return `has no ${differs.task} task, which every package has`;
  const rest =
    differs.most === null
      ? "and no way of running it is most packages'"
      : `not the rest's \`${differs.most}\``;
  return `its ${differs.task} task runs \`${differs.runs}\`, ${rest}`;
};

export const taskFindings = (
  differences: readonly TaskDifference[],
): readonly ConventionFinding[] =>
  differences.map((differs) => ({
    kind: "task",
    folder: differs.folder,
    differs,
    words: shownWords(`✗ ${differs.folder}: ${wordsOf(differs)}`),
  }));

/** The tasks two packages or more have that the repo hasn't said are shared: named, and not judged. */
export const tasksNotListed = (
  folders: readonly FilePath[],
  shared: readonly SharedTask[],
  tasks: readonly PackageTask[],
): readonly ShownWords[] => {
  const others = tasks.filter(
    ({ folder, task }) => folders.includes(folder) && !shared.some((each) => each.task === task),
  );
  const many = [...Map.groupBy(others, ({ task }) => task)].filter(
    ([, having]) => having.length > 1,
  );
  return many.length === 0
    ? []
    : [
        shownWords(
          `  tasks not listed as shared, so not judged: ${many.map(([task, having]) => `${task} (${String(having.length)} packages)`).join(", ")}`,
        ),
      ];
};
