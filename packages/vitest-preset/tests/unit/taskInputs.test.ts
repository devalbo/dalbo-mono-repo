import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Each task that reads code reruns when a package it depends on changes (slice-031a, item 210): moon
 * gives the cache for a change no input names.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const FILES = globSync([".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT });

const OWN_CODE = /@group\(sources\)/u;
const DEPENDED_ON = /\{ project: "\^", group: "sources" \}/u;
const EVERY_MANIFEST = /"\/packages\/\*\/package\.json"/u;

const RUNS_VITEST = /command: "vitest"/u;
/** What says which run it is, and so which tests are skipped (slice-031f). */
const WHICH_RUN = /"\$DALBO_TEST_RUN"/u;

/** A file's tasks, each with its text, cut at each name under `tasks:`. */
const tasksIn = (text: string): readonly (readonly [name: string, body: string])[] =>
  (text.split(/^tasks:$/mu)[1] ?? "")
    .split(/^ {2}(?=[\w-]+:$)/mu)
    .slice(1)
    .map((body) => [body.slice(0, body.indexOf(":")), body]);

/** The tasks that name their own code and not what they depend on. */
const lacking = (text: string): readonly string[] =>
  tasksIn(text)
    .filter(([, body]) => OWN_CODE.test(body))
    .filter(([, body]) => !DEPENDED_ON.test(body) || !EVERY_MANIFEST.test(body))
    .map(([name]) => name);

/** A file of two tasks, the first with `inputs`. */
const task = (inputs: string): string =>
  `tasks:\n  built:\n    inputs: [${inputs}]\n  other:\n    inputs: []\n`;

describe("a task's inputs", () => {
  it("name, beside its own code, that of the packages it depends on, and every manifest", () => {
    const read = FILES.map((file) => [file, readFileSync(join(ROOT, file), "utf8")] as const);
    expect(read.flatMap(([file, text]) => lacking(text).map((name) => `${file}: ${name}`))).toEqual(
      [],
    );
    const readers = read.flatMap(([, text]) =>
      tasksIn(text).flatMap(([name, body]) => (OWN_CODE.test(body) ? [name] : [])),
    );
    expect(readers.toSorted()).toEqual([
      "coverage",
      "integration",
      "integration",
      "lint",
      "property",
      "scenarios",
      "scenarios-quick",
      "scenarios-whole",
      "seams",
      "typecheck",
    ]);
  });

  it("name which run it is, in every task that runs Vitest", () => {
    const running = FILES.flatMap((file) =>
      tasksIn(readFileSync(join(ROOT, file), "utf8"))
        .filter(([, body]) => RUNS_VITEST.test(body))
        .map(([name, body]) => ({ file, name, named: WHICH_RUN.test(body) })),
    );
    expect(running.length).toBeGreaterThan(5);
    expect(running.filter(({ named }) => !named)).toEqual([]);
  });

  // A whole path in what's run is in its hash, so no other worktree would ever take its pass (slice-031d).
  it("and what's run, are never by a whole path", () => {
    const whole = [...FILES, "moon.yml"].filter((file) =>
      /\$(?:workspace|project)Root|\$workingDir/u.test(readFileSync(join(ROOT, file), "utf8")),
    );
    expect(whole).toEqual([]);
  });

  it("are found lacking when either is left out", () => {
    expect(lacking(task('"@group(sources)", "/packages/*/package.json"'))).toEqual(["built"]);
    expect(lacking(task('"@group(sources)", { project: "^", group: "sources" }'))).toEqual([
      "built",
    ]);
  });
});
