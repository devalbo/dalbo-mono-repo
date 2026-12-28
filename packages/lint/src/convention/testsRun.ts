import { posix } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import type { ConventionFinding } from "./conventionFindings.ts";
import type { Conventions, PackageTask } from "./conventions.contract.ts";
import { FIXTURE, packageOf } from "./packageOf.ts";

/** Tests that nothing runs (slice-023f, Design 3): a folder of them in a package without the task, and a file by an ending no run reads. */

/** A file's path from its package's folder. */
const under = (folder: FilePath, path: FilePath) => posix.relative(folder, path);

const NAMED_AS_A_TEST = /\.(?:test|spec)\.[cm]?[jt]sx?$/u;

/** A package, and its files. */
interface PackageFiles {
  readonly folder: FilePath;
  readonly files: readonly FilePath[];
}

/** The packages judged, and every file git lists. */
interface RepoFiles {
  readonly folders: readonly FilePath[];
  readonly paths: readonly FilePath[];
}

/** Each folder of a package's tests that no task of its runs. */
const unrunIn = (
  { folder, files }: PackageFiles,
  tests: Conventions["tests"],
  tasks: readonly PackageTask[],
): readonly ShownWords[] =>
  tests
    .filter((each) => files.some((path) => under(folder, path).startsWith(`${each.folder}/`)))
    .filter(({ by }) => !tasks.some((task) => task.folder === folder && task.task === by))
    .map((each) =>
      shownWords(
        `✗ ${folder}/${each.folder}: nothing runs it, since ${folder} has no ${each.by} task`,
      ),
    );

/** Each of a package's tests whose name no run reads. */
const unreadIn = (
  { folder, files }: PackageFiles,
  testFilesEnd: Conventions["testFilesEnd"],
): readonly ShownWords[] =>
  testFilesEnd === null
    ? []
    : files
        .filter((path) => under(folder, path).startsWith("tests/"))
        .filter((path) => NAMED_AS_A_TEST.test(path) && !path.endsWith(testFilesEnd))
        .map((path) =>
          shownWords(
            `✗ ${path}: no run reads it, since a test's name here ends in ${testFilesEnd}`,
          ),
        );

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
    const inPackage = { folder, files: own.get(folder) ?? [] };
    const words = [...unrunIn(inPackage, tests, tasks), ...unreadIn(inPackage, testFilesEnd)];
    return words.map((each) => ({ kind: "tests", folder, words: each }));
  });
};
