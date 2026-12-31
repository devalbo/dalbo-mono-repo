import { describe, expect, it } from "vitest";
import { sharedTaskSchema, testFilesEndSchema } from "#src/convention/conventions.contract.ts";
import { taskDifferences, taskFindings } from "#src/convention/taskDifferences.ts";
import { testsNotRun } from "#src/convention/testsRun.ts";
import { at, runs } from "./conventionWorkspaces.ts";

/** Who differs, worked out from what each package runs (src/convention/taskDifferences.ts), and the tests nothing runs (testsRun.ts). */

const FOLDERS = [at("apps/one"), at("tools/file"), at("tools/saw")];
const TYPES = [sharedTaskSchema.parse({ task: "types", in: "every" })];
const SLOW = [sharedTaskSchema.parse({ task: "slow", in: "some" })];
const wordsOf = (...args: Readonly<Parameters<typeof taskDifferences>>) =>
  taskFindings(taskDifferences(...args)).map(({ words }) => words);

describe("taskDifferences", () => {
  it("names the one that runs it otherwise than most, and one that hasn't it", () => {
    // Arrange
    const tasks = [
      runs("apps/one", "types", "check ."),
      runs("tools/file", "types", "check ."),
      runs("tools/saw", "types", "check src"),
    ];

    // Act
    const words = wordsOf([...FOLDERS, at("tools/new")], TYPES, tasks);

    // Assert
    expect(words).toStrictEqual([
      "✗ tools/new: has no types task, which every package has",
      "✗ tools/saw: its types task runs `check src`, not the rest's `check .`",
    ]);
  });

  it("names each where no way is most packages', the root's no part of it", () => {
    // Arrange
    const tasks = [
      runs("tools/file", "types", "check ."),
      runs("tools/saw", "types", "b"),
      runs(".", "types", "check ."),
    ];

    // Act
    const words = wordsOf(FOLDERS.slice(1), TYPES, tasks);

    // Assert
    expect(words).toStrictEqual([
      "✗ tools/file: its types task runs `check .`, and no way of running it is most packages'",
      "✗ tools/saw: its types task runs `b`, and no way of running it is most packages'",
    ]);
  });

  it("leaves be a task for some that others haven't, one alone having it any way it likes", () => {
    // Act
    const words = wordsOf(FOLDERS, SLOW, [
      runs("tools/saw", "slow", "slow ."),
      runs("tools/saw", "other", "check ."),
    ]);

    // Assert
    expect(words).toStrictEqual([]);
  });
});

const TESTS = {
  tests: [{ folder: at("tests/slow"), by: runs(".", "slow", "check .").task }],
  testFilesEnd: ".test.ts",
};
const saidOf = (...paths: readonly Parameters<typeof at>[0][]) =>
  testsNotRun(
    {
      tests: TESTS.tests,
      testFilesEnd: testFilesEndSchema.parse(TESTS.testFilesEnd),
    },
    { folders: [at("tools"), at("tools/saw")], paths: paths.map((path) => at(path)) },
    [runs("tools/saw", "slow", "check .")],
  ).map(({ words }) => words);

describe("testsNotRun", () => {
  it("names a folder of tests in a package without the task, and none in one that has it", () => {
    // Act
    const said = saidOf(
      "tools/tests/slow/a.test.ts",
      "tools/tests/slow/b.test.ts",
      "tools/tests/slower/c.test.ts",
      "tools/saw/tests/slow/a.test.ts",
    );

    // Assert
    expect(said).toStrictEqual([
      "✗ tools/tests/slow: nothing runs it, since tools has no slow task",
    ]);
  });

  it("names a test by another ending, but no helper, no source file, no fixture, and no file out of every package", () => {
    // Act
    const said = saidOf(
      "tools/saw/tests/unit/a.spec.ts",
      "tools/saw/tests/unit/b.test.tsx",
      "tools/saw/tests/unit/c.test.ts",
      "tools/saw/tests/helpers/d.ts",
      "tools/saw/src/e.spec.ts",
      "tools/saw/tests/fixtures/f.spec.ts",
      "elsewhere/tests/g.spec.ts",
    );

    // Assert
    expect(said).toStrictEqual([
      "✗ tools/saw/tests/unit/a.spec.ts: no run reads it, since a test's name here ends in .test.ts",
      "✗ tools/saw/tests/unit/b.test.tsx: no run reads it, since a test's name here ends in .test.ts",
    ]);
  });
});
