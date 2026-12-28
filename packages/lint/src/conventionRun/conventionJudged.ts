import { type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type CheckReport, type FolderPath, type Ports, unable } from "dalbo-limits";
import type { JudgedBy } from "#src/convention/conventionCheck.ts";
import { tsconfigsFound } from "#src/convention/conventionReading.ts";
import type { Conventions, PackageTask, TaskRunner } from "#src/convention/conventions.contract.ts";
import {
  conventionsAt,
  judgedOf,
  notJudgedNotes,
  settingsForNothing,
} from "#src/convention/conventionSettings.ts";
import { workspaceFolders } from "#src/convention/conventionWorkspace.ts";
import { taskDifferences, taskFindings, tasksNotListed } from "#src/convention/taskDifferences.ts";
import { testsNotRun } from "#src/convention/testsRun.ts";

/** A repo judged by what it says of itself, or why it couldn't be (slice-023f). */

/** A runner we read, by its name. */
export interface RunnerNamed {
  readonly name: ShownWords;
  readonly runner: TaskRunner;
}

const NOT_JUDGED = shownWords("config-by-convention ✗: not judged");

/** What stood in the way of judging. */
export interface Stopped {
  readonly kind: "stopped";
  readonly answer: CheckReport;
}
export const stopped = (...lines: readonly ShownWords[]): Stopped => ({
  kind: "stopped",
  answer: unable([...lines, NOT_JUDGED]),
});

type TasksRead = { readonly kind: "read"; readonly tasks: readonly PackageTask[] } | Stopped;

/** What each package runs, by the runner that's in the repo; asked only where the repo has said something of its tasks. */
const tasksAt = (
  root: FolderPath,
  { sharedTasks, tests }: Conventions,
  runners: readonly RunnerNamed[],
): TasksRead => {
  if (sharedTasks.length + tests.length === 0) return { kind: "read", tasks: [] };
  const at = filePathSchema.parse(root);
  const found = runners.find(({ runner }) => runner.isIn(at));
  if (found === undefined)
    return stopped(
      shownWords(
        `✗ config-conventions.json lists tasks, and what runs them here isn't one that's read, which are: ${runners.map(({ name }) => name).join(", ")}`,
      ),
    );
  try {
    return { kind: "read", tasks: found.runner.tasksIn(at) };
  } catch (error) {
    return stopped(
      shownWords(`✗ ${found.name} couldn't say what each package runs: ${String(error)}`),
    );
  }
};

/** What a repo was judged by, once all of it could be read. */
export interface Judged extends JudgedBy {
  readonly kind: "judged";
}

/** A repo, and the files git lists there. */
export interface RepoRead extends Pick<Ports, "readText"> {
  readonly root: FolderPath;
  readonly paths: readonly FilePath[];
}

/** What a repo says of itself: its settings, its packages, and what each runs. */
interface Said {
  readonly kind: "said";
  readonly conventions: Conventions;
  readonly packages: readonly FilePath[];
  readonly tasks: readonly PackageTask[];
}

const saidAt = (
  { root, readText, paths }: RepoRead,
  runners: readonly RunnerNamed[],
): Said | Stopped => {
  const read = conventionsAt(readText);
  if (read.kind === "unusable") return stopped(shownWords(`✗ ${read.why}`));
  const conventions = read.value;
  const workspace = workspaceFolders({ readText, paths });
  if (workspace.kind === "refused") return stopped(workspace.why);
  const ran = tasksAt(root, conventions, runners);
  if (ran.kind === "stopped") return ran;
  return { kind: "said", conventions, packages: workspace.folders, tasks: ran.tasks };
};

/** Every finding, or why it stopped. */
export const judgedAt = (repo: RepoRead, runners: readonly RunnerNamed[]): Judged | Stopped => {
  const said = saidAt(repo, runners);
  if (said.kind === "stopped") return said;
  const { conventions, packages, tasks } = said;
  const { readText, paths } = repo;
  const nothing = settingsForNothing(packages, conventions, tasks);
  const folders = judgedOf(packages, conventions);
  const tsconfigs = tsconfigsFound({ readText, paths, folders: packages }, folders, conventions);
  const unread = [...nothing, ...tsconfigs.unreadable];
  if (folders.length === 0) return stopped(...unread, shownWords("✗ no package to judge"));
  if (unread.length > 0) return stopped(...unread);
  const { sharedTasks } = conventions;
  return {
    kind: "judged",
    folders,
    findings: [
      ...tsconfigs.findings,
      ...taskFindings(taskDifferences(folders, sharedTasks, tasks)),
      ...testsNotRun(conventions, { folders, paths }, tasks),
    ],
    notes: [
      ...(sharedTasks.length === 0 ? [] : tasksNotListed(folders, sharedTasks, tasks)),
      ...notJudgedNotes(conventions),
    ],
  };
};
