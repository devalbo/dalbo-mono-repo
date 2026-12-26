import { posix } from "node:path";
import { shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import type { ConventionFinding } from "./conventionFindings.ts";
import type { Conventions, PackageTask } from "./conventions.contract.ts";
import { FIXTURE, packageOf } from "./packageOf.ts";

/** Tests that nothing runs (slice-023f, Design 3): a folder of them in a package without the task, and a file by an ending no run reads. */

/** A file's path from its package's folder. */
const under = (folder: FilePath, path: FilePath) => posix.relative(folder, path);

const NAMED_AS_A_TEST = /\.(?:test|spec)\.[cm]?[jt]sx?$/u;

/** The packages judged, and every file git lists. */
interface RepoFiles {
  readonly folders: readonly FilePath[];
  readonly paths: readonly FilePath[];
}

export const testsNotRun = (
  { tests, testFilesEnd }: Pick<Conventions, "tests" | "testFilesEnd">,
  { folders, paths }: RepoFiles,
  tasks: readonly PackageTask[],
): readonly ConventionFinding[] => {
  const own = Map.groupBy(
    paths.filter((path) => !FIXTURE.test(path)),
    (path) => packageOf(folders, path),
  );
  return folders.flatMap((folder) => {
    const files = own.get(folder) ?? [];
    const unrun = tests
      .filter((each) => files.some((path) => under(folder, path).startsWith(`${each.folder}/`)))
      .filter(({ by }) => !tasks.some((task) => task.folder === folder && task.task === by))
      .map(
        (each) =>
          `✗ ${folder}/${each.folder}: nothing runs it, since ${folder} has no ${each.by} task`,
      );
    const unread =
      testFilesEnd === null
        ? []
        : files
            .filter((path) => under(folder, path).startsWith("tests/"))
            .filter((path) => NAMED_AS_A_TEST.test(path) && !path.endsWith(testFilesEnd))
            .map(
              (path) =>
                `✗ ${path}: no run reads it, since a test's name here ends in ${testFilesEnd}`,
            );
    return [...unrun, ...unread].map((words) => ({
      kind: "tests",
      folder,
      words: shownWords(words),
    }));
  });
};
