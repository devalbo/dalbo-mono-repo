import { shownWords } from "dalbo-brands";
import type { JudgedBy } from "#src/convention/conventionCheck.ts";
import { tsconfigsFound } from "#src/convention/conventionReading.ts";
import {
  judgedOf,
  notJudgedNotes,
  settingsForNothing,
} from "#src/convention/conventionSettings.ts";
import { taskDifferences, taskFindings, tasksNotListed } from "#src/convention/taskDifferences.ts";
import { testsNotRun } from "#src/convention/testsRun.ts";
import { foldersNamed } from "#src/imports/foldersNamed.ts";
import { type RepoRead, type RunnerNamed, saidAt, type Stopped, stopped } from "./repoSaid.ts";

/** A repo judged by what it says of itself, or why it couldn't be (slice-023f). */

/** What a repo was judged by, once all of it could be read. */
export interface Judged extends JudgedBy {
  readonly kind: "judged";
}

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
      ...foldersNamed(conventions, folders, { readText, paths }),
      ...taskFindings(taskDifferences(folders, sharedTasks, tasks)),
      ...testsNotRun(conventions, { folders, paths }, tasks),
    ],
    notes: [
      ...(sharedTasks.length === 0 ? [] : tasksNotListed(folders, sharedTasks, tasks)),
      ...notJudgedNotes(conventions),
    ],
  };
};
