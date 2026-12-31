/** From bfg-mono-repo's tooling/scripts/tests/packages/conventionCommand.test.ts at 7ce6e0de0. */
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { configConventionsRun, USAGE } from "#src/convention/conventionCommand.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";
import {
  ALIKE,
  at,
  conventionsOver,
  LIST,
  listed,
  LOOSE,
  OTHERWISE,
  packageAt,
  runnerOf,
  runs,
  settings,
  TASKS,
  KEPT,
} from "./conventionWorkspaces.ts";

/** config-by-convention over a made-up repo (src/convention/conventionCommand.ts), its files and its runner stood in. */

describe("config-by-convention, passing", () => {
  it("passes packages set up alike, with no list there", async () => {
    // Act
    const answer = await conventionsOver(ALIKE, runnerOf(TASKS, "here")).run(".");

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["config-by-convention ✓: 3 packages, set up alike but for the 0 approved"],
    });
  });
});

describe("config-by-convention, passing what's approved", () => {
  it("passes each kind a row approves", async () => {
    // Arrange
    const files = {
      ...LOOSE,
      ...listed(
        { kind: "tsconfig", folder: "tools/saw", part: "strict" },
        { kind: "task", folder: "tools/saw", task: "types", runs: "check src" },
        { kind: "task", folder: "apps/one", task: "types", runs: null },
      ),
    };
    const runner = runnerOf(
      [
        runs("tools/file", "types", "check ."),
        runs("tools/saw", "slow", "check ."),
        runs("tools/saw", "types", "check src"),
        runs(".", "types", "check ."),
      ],
      "here",
    );
    const most = runnerOf(
      [...runner.tasksIn(at(".")), runs("tools/more", "types", "check .")],
      "here",
    );

    // Act
    const { exit, lines } = await conventionsOver(
      { ...files, ...packageAt("tools/more", KEPT) },
      most,
    ).run();

    // Assert
    expect(lines).toStrictEqual([
      "config-by-convention ✓: 4 packages, set up alike but for the 3 approved",
    ]);
    expect(exit).toBe(0);
  });
});

describe("config-by-convention, refusing", () => {
  it("refuses one of each kind, and each row nothing needs any more", async () => {
    // Arrange
    const files = {
      ...LOOSE,
      "tools/file/tests/slow/a.test.ts": shownWords(""),
      ...listed(
        { kind: "tsconfig", folder: "tools/file", part: "strict" },
        { kind: "task", folder: "tools/file", task: "types", runs: null },
        { kind: "task", folder: "tools/file", task: "types", runs: "check it" },
      ),
    };

    // Act
    const answer = await conventionsOver(files, OTHERWISE).run();

    // Assert
    expect(answer).toStrictEqual({
      exit: 1,
      counts: [
        { of: "task/types", in: "tools/saw", many: 1, needsApproval: true },
        { of: "tests", in: "tools/file", many: 1, needsApproval: false },
        { of: "tsconfig/strict", in: "tools/saw", many: 1, needsApproval: true },
      ],
      lines: [
        "✗ tools/saw/tsconfig.json: sets strict to false, not the shared true",
        "✗ tools/saw: its types task runs `check src`, not the rest's `check .`",
        "✗ tools/file/tests/slow: nothing runs it, since tools/file has no slow task",
        `✗ ${LIST} approves tools/file's strict, and it doesn't differ there any more: take its row out`,
        `✗ ${LIST} approves tools/file having no types, and it doesn't differ there any more: take its row out`,
        `✗ ${LIST} approves tools/file's types as \`check it\`, and it doesn't differ there any more: take its row out`,
        "config-by-convention ✗: 3 refused, 3 no longer needed, of 3 packages",
      ],
    });
  });
});

describe("config-by-convention, the names of a package's folders", () => {
  it("refuses a package whose package.json has none for a folder it has", async () => {
    // Arrange
    const files = { ...ALIKE, "tools/saw/src/cut.ts": shownWords("") };

    // Act
    const answer = await conventionsOver(files, runnerOf(TASKS, "here")).run();

    // Assert
    expect(answer).toStrictEqual({
      exit: 1,
      counts: [{ of: "names", in: "tools/saw", many: 1, needsApproval: false }],
      lines: [
        `✗ tools/saw/package.json: its "imports" has no "#src/*.ts": "./src/*.ts"`,
        "config-by-convention ✗: 1 refused, 0 no longer needed, of 3 packages",
      ],
    });
  });
});

describe("config-by-convention, a row for something else", () => {
  it("refuses a row that's there twice, though it's needed", async () => {
    // Arrange
    const row = { kind: "tsconfig", folder: "tools/saw", part: "strict" };

    // Act
    const { exit, lines } = await conventionsOver(
      { ...LOOSE, ...listed(row, row) },
      runnerOf(TASKS, "here"),
    ).run();

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(`✗ ${LIST} approves tools/saw's strict twice: take one of its rows out`);
  });

  it("takes no row for another package's, another part's or another line's", async () => {
    // Arrange
    const files = {
      ...LOOSE,
      ...listed(
        { kind: "tsconfig", folder: "tools/saw", part: "target" },
        { kind: "tsconfig", folder: "apps/one", part: "strict" },
        { kind: "task", folder: "tools/saw", task: "types", runs: "check it" },
        { kind: "task", folder: "tools/saw", task: "slow", runs: "check src" },
      ),
    };

    // Act
    const { lines } = await conventionsOver(files, OTHERWISE).run();

    // Assert
    expect(lines.at(-1)).toBe(
      "config-by-convention ✗: 2 refused, 4 no longer needed, of 3 packages",
    );
  });
});

describe("config-by-convention, its arguments", () => {
  it.each([{ argv: ["a", "b"] }, { argv: ["--today"] }, { argv: ["--yesterday"] }])(
    "is its usage for $argv",
    async ({ argv }) => {
      // Act
      const answer = await conventionsOver(ALIKE, runnerOf(TASKS, "here")).run(...argv);

      // Assert
      expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
    },
  );
});

describe("config-by-convention, what it can't ask", () => {
  it("exits 2 where git can't list the files", async () => {
    // Act
    const answer = await configConventionsRun([], {
      portsAt: repoOf({}, "can't"),
      runners: [],
    });

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      counts: [],
      lines: ["✗ git couldn't list the root's files", "config-by-convention ✗: not judged"],
    });
  });

  it("exits 2 where the runner can't be asked, in its words, never as nothing to judge", async () => {
    // Act
    const answer = await conventionsOver(ALIKE, runnerOf(null, "here")).run();

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      counts: [],
      lines: [
        "✗ planted couldn't say what each package runs: Error: planted: it can't be asked",
        "config-by-convention ✗: not judged",
      ],
    });
  });
});

describe("config-by-convention, with a runner it doesn't read", () => {
  it.each([
    { what: "shared tasks", said: { tests: [] } },
    { what: "tests a task runs", said: { sharedTasks: [] } },
  ])(
    "stops where $what are listed and no runner it reads is there, naming those it does",
    async ({ said }) => {
      // Act
      const answer = await conventionsOver(
        { ...ALIKE, ...settings(said) },
        runnerOf(TASKS, "elsewhere"),
      ).run();

      // Assert
      expect(answer).toStrictEqual({
        exit: 2,
        counts: [],
        lines: [
          "✗ config-conventions.json lists tasks, and what runs them here isn't one that's read, which are: planted",
          "config-by-convention ✗: not judged",
        ],
      });
    },
  );
});
