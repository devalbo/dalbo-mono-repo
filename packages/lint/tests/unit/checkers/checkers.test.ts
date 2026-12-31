import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { CHECKERS } from "#src/checkers/checkers.ts";
import type { Words } from "#tests/helpers/written.ts";

/** The one list of our checkers, held to what this repo's checks run (src/checkers/checkers.ts; slice-023h, Designs 6 and 14). */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const textAt = (path: Parameters<typeof join>[0]) =>
  shownWords(readFileSync(join(ROOT, path), "utf8"));
const MOON = globSync(["moon.yml", ".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT })
  .toSorted()
  .map((file) => textAt(file));

/** What's a task's and isn't run: its key, and each line further in, wherever among the rest it's written. */
const NOT_RUN = /^ {4}(?:inputs|options|deps|env):.*\n(?: {5,}.*\n|\n)*/gmu;
/** Each task under `tasks:`, by its name, with what it runs. */
const tasksIn = (moon: readonly ShownWords[]) =>
  moon.flatMap((text) =>
    (text.split(/^tasks:$/mu)[1] ?? "")
      .split(/^ {2}(?=[\w-]+:$)/mu)
      .slice(1)
      .map((body) => ({
        task: shownWords(body.slice(0, body.indexOf(":"))),
        runs: shownWords(body.replaceAll(NOT_RUN, "")),
      })),
  );

/** The checks that run a program of ours and count nothing: each a task's name, and why. */
const COUNT_NOTHING = {
  contract: "it writes what `pnpm quick` reads, and holds nothing",
  "end-to-end":
    "it runs dalbo's install in another repo, as a suite does, by a program that starts Vitest",
  stress: "it runs the stress cases, as a suite does, by a program that starts Vitest",
  "tests-load": "it lists the tests, and what can't load is Vitest's to say",
};
const LISTED = new Set([
  ...CHECKERS.map(({ task }) => String(task)),
  ...Object.keys(COUNT_NOTHING),
]);
/** A script file, wherever it is; a tool's config is none. */
const PROGRAM = /(?<!\.config)\.[cm]?[jt]s\b/u;
/** The tasks that run a program of ours, and are in neither part of the list. */
const notListed = (moon: readonly ShownWords[]) =>
  tasksIn(moon)
    .filter(({ runs }) => PROGRAM.test(runs))
    .map(({ task }) => task)
    .filter((task) => !LISTED.has(task));

/** A program of ours that prints a checker's result, by itself and in no test. */
const printsResult = (file: Words) =>
  !file.endsWith(".test.ts") && textAt(file).includes('from "dalbo-brands/print-report"');
/** The file a program's in: the scan's own is loaded by the file its command names (slice-031c). */
const fileOf = (program: Words) =>
  program.endsWith("/scrubCheck.ts") ? "packages/dalbo/bin/run/scrubCheck.ts" : program;

describe("the list of checkers", () => {
  it("has each of this repo's checks that runs a program of ours, in one part or the other", () => {
    // Act
    const missed = notListed(MOON);

    // Assert
    expect(missed).toStrictEqual([]);
    expect(LISTED.size).toBe(
      new Set(CHECKERS.map(({ task }) => task)).size + Object.keys(COUNT_NOTHING).length,
    );
  });

  it("is told of one that isn't in it, however it's run", () => {
    // Arrange
    const planted = [
      'args: ["packages/lint/bin/new.ts"]\n    inputs: []',
      'script: "node ../lint/bin/new.ts"',
      'args: ["packages/lint/bin/run/new.ts"]',
      'args: ["bin/new.mjs"]',
      'args: ["tests/tags/new.ts"]',
      "args:\n      - packages/lint/bin/new.ts",
      'inputs:\n      [\n        "/a",\n      ]\n    args: ["packages/lint/bin/new.ts"]',
    ].map((runs, at) => shownWords(`tasks:\n  new-${String(at)}:\n    ${runs}\n`));

    // Act
    const missed = notListed(planted);

    // Assert
    expect(missed).toStrictEqual(planted.map((_text, at) => `new-${String(at)}`));
  });

  it.each(CHECKERS.filter(({ task }) => task !== null))(
    "runs $checker as its check does",
    ({ program, args, task }) => {
      // Arrange
      const within = program.split("/").slice(2);

      // Act
      const own = tasksIn(MOON).find((one) => one.task === String(task));

      // Assert
      expect(own?.runs).toContain(within.join("/"));
      for (const word of args) expect(own?.runs).toContain(`"${word}"`);
    },
  );
});

describe("the programs that print a checker's result", () => {
  it("are each in the list", () => {
    // Arrange
    const programs = globSync("packages/*/{bin,tests}/**/*.ts", { cwd: ROOT }).filter((file) =>
      printsResult(file),
    );

    // Act
    const listed = CHECKERS.map(({ program }) => fileOf(program));

    // Assert
    expect(programs.toSorted()).toStrictEqual(listed.toSorted());
  });
});
