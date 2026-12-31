import { type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type CheckReport, type FolderPath, type Ports, unable } from "dalbo-limits";
import type { Conventions, PackageTask, TaskRunner } from "#src/convention/conventions.contract.ts";
import { conventionsAt } from "#src/convention/conventionSettings.ts";
import { workspaceFolders } from "#src/convention/conventionWorkspace.ts";

/** What a repo says of itself, all that it's judged by, or why it couldn't be read (slice-023f). */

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
  const asked = found.runner.tasksIn(at);
  return asked.kind === "answered"
    ? { kind: "read", tasks: asked.tasks }
    : stopped(shownWords(`✗ ${found.name} couldn't say what each package runs: ${asked.why}`));
};

/** A repo, and the files git lists there. */
export interface RepoRead extends Pick<Ports, "readText"> {
  readonly root: FolderPath;
  readonly paths: readonly FilePath[];
}

/** What a repo says of itself: its settings, its packages, and what each runs. */
export interface Said {
  readonly kind: "said";
  readonly conventions: Conventions;
  readonly packages: readonly FilePath[];
  readonly tasks: readonly PackageTask[];
}

export const saidAt = (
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
