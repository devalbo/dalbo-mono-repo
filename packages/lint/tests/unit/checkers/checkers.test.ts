import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { CHECKERS, COUNT_NOTHING } from "#src/checkers/checkers.ts";

/** The one list of our checkers, held to what this repo's checks run (src/checkers/checkers.ts; slice-023h, Designs 6 and 14). */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const textAt = (path: Parameters<typeof join>[0]) =>
  shownWords(readFileSync(join(ROOT, path), "utf8"));
const MOON = globSync(["moon.yml", ".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT })
  .toSorted()
  .map((file) => textAt(file));

/** Each task under `tasks:`, by its name, with what it runs: all that's written of it before its inputs. */
const tasksIn = (moon: readonly ShownWords[]) =>
  moon.flatMap((text) =>
    (text.split(/^tasks:$/mu)[1] ?? "")
      .split(/^ {2}(?=[\w-]+:$)/mu)
      .slice(1)
      .map((body) => ({
        task: shownWords(body.slice(0, body.indexOf(":"))),
        runs: shownWords(body.replace(/^ {4}(?:inputs|options|deps):[^]*/mu, "")),
      })),
  );

const LISTED = new Set([...CHECKERS, ...COUNT_NOTHING].map(({ task }) => String(task)));
/** The tasks that run a program of a package's `bin/`, and are in neither part of the list. */
const notListed = (moon: readonly ShownWords[]) =>
  tasksIn(moon)
    .filter(({ runs }) => /\/bin\/\w+\.ts/u.test(runs))
    .map(({ task }) => task)
    .filter((task) => !LISTED.has(task));

describe("the list of checkers", () => {
  it("has each of this repo's checks that runs a program of ours, in one part or the other", () => {
    // Act
    const missed = notListed(MOON);

    // Assert
    expect(missed).toStrictEqual([]);
    expect(LISTED.size).toBe(new Set(CHECKERS.map(({ task }) => task)).size + COUNT_NOTHING.length);
  });

  it("is told of one that isn't in it, however it's run", () => {
    // Arrange
    const planted = ['args: ["packages/lint/bin/new.ts"]', 'script: "node ../lint/bin/new.ts"'].map(
      (runs, at) => shownWords(`tasks:\n  new-${String(at)}:\n    ${runs}\n    inputs: []\n`),
    );

    // Act
    const missed = notListed(planted);

    // Assert
    expect(missed).toStrictEqual(["new-0", "new-1"]);
  });

  it.each(CHECKERS.filter(({ task }) => task !== null))(
    "runs $checker as its check does",
    ({ program, args, task }) => {
      // Arrange
      const [, , ...within] = program.split("/");

      // Act
      const [own] = tasksIn(MOON).filter((one) => one.task === String(task));

      // Assert
      expect(own?.runs).toContain(within.join("/"));
      for (const word of args) expect(own?.runs).toContain(`"${word}"`);
    },
  );
});

describe("the programs that print a checker's result", () => {
  it("are each in the list", () => {
    // Arrange
    const programs = globSync("packages/*/{bin,tests}/**/*.ts", { cwd: ROOT }).filter(
      (file) =>
        !file.endsWith(".test.ts") && textAt(file).includes('from "dalbo-brands/print-report"'),
    );
    // The scan's own is loaded by the file its command names (slice-031c).
    const loaded = "packages/dalbo/bin/run/scrubCheck.ts";

    // Act
    const listed = CHECKERS.map(({ program }) =>
      program.endsWith("/scrubCheck.ts") ? loaded : String(program),
    );

    // Assert
    expect(programs.toSorted()).toStrictEqual(listed.toSorted());
  });
});
