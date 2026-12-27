import { globSync, readFileSync } from "node:fs";
import { join, matchesGlob } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { kindWithFolderSchema } from "#src/tags/kinds.contract.ts";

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
const tasksIn = (text: ShownWords): readonly (readonly [name: ShownWords, body: ShownWords])[] =>
  (text.split(/^tasks:$/mu)[1] ?? "")
    .split(/^ {2}(?=[\w-]+:$)/mu)
    .slice(1)
    .map((body) => [shownWords(body.slice(0, body.indexOf(":"))), shownWords(body)]);

/** The tasks that name their own code and not what they depend on. */
const lacking = (text: ShownWords): readonly ShownWords[] =>
  tasksIn(text)
    .filter(([, body]) => OWN_CODE.test(body))
    .filter(([, body]) => !DEPENDED_ON.test(body) || !EVERY_MANIFEST.test(body))
    .map(([name]) => name);

/** A file of two tasks, the first with `inputs`. */
const task = (inputs: ShownWords) =>
  shownWords(`tasks:\n  built:\n    inputs: [${inputs}]\n  other:\n    inputs: []\n`);
const read = (file: (typeof FILES)[number]) => shownWords(readFileSync(join(ROOT, file), "utf8"));

describe("a task's inputs", () => {
  it("name, beside its own code, that of the packages it depends on, and every manifest", () => {
    const all = FILES.map((file) => [file, read(file)] as const);
    expect(all.flatMap(([file, text]) => lacking(text).map((name) => `${file}: ${name}`))).toEqual(
      [],
    );
    const readers = all.flatMap(([, text]) =>
      tasksIn(text).flatMap(([name, body]) => (OWN_CODE.test(body) ? [name] : [])),
    );
    expect(readers.toSorted()).toEqual([
      "coverage",
      "integration",
      "integration",
      "integration",
      "integration",
      "lint",
      "property",
      "scenarios",
      "scenarios-quick",
      "scenarios-whole",
      "typecheck",
    ]);
  });
});

describe("the folders of tests a unit run's inputs leave out", () => {
  // moon's files can't import, so they're written there, and held to the kinds here (slice-047g).
  it.each([
    [".moon/tasks/checks.yml", "coverage"],
    [".moon/tasks/quick.yml", "quick-unit"],
  ])("are every kind's with a folder but its own: %s, %s", (file = "", wanted = "") => {
    // Act
    const [, body = ""] = tasksIn(read(file)).find(([name]) => String(name) === wanted) ?? [];
    const left = [...body.matchAll(/"!tests\/([\w-]+)\/\*\*\/\*"/gu)].map(([, kind]) =>
      String(kind),
    );

    // Assert
    const kinds = kindWithFolderSchema.exclude(["unit"]).options;
    expect(new Set(left)).toEqual(new Set(kinds.map(String)));
  });
});

describe("what moon is told of a file one task reads or writes by name", () => {
  // One left out, a changed kind of test would pass the lint from the cache (slice-047g).
  it("is, for lint, every file of ours that its config is made from", () => {
    // Arrange
    const config = readFileSync(join(ROOT, "oxlint.config.ts"), "utf8");
    const [, lint = ""] =
      tasksIn(read(".moon/tasks/checks.yml")).find(([name]) => String(name) === "lint") ?? [];
    const inputs = [...lint.matchAll(/"\/(packages\/[^"]+)"/gu)].map(([, input = ""]) => input);

    // Act
    const from = [...config.matchAll(/from "\.\/(packages\/[^"]+)"/gu)].map(
      ([, file = ""]) => file,
    );
    const unnamed = from.filter((file) => !inputs.some((input) => matchesGlob(file, input)));

    // Assert
    expect(from.length).toBeGreaterThan(1);
    expect(unnamed).toEqual([]);
  });

  // One left out isn't there from the cache, so `quick` would say nothing of a contract that can't be told.
  it("is, for contract, both the files it writes", () => {
    // Act
    const [, body] =
      tasksIn(read(".moon/tasks/quick.yml")).find(([name]) => String(name) === "contract") ?? [];

    // Assert
    expect(body).toContain('outputs: [".check/contract.sum", ".check/contract.why"]');
  });
});

describe("a task's inputs, for what runs and where", () => {
  it("name which run it is, in every task that runs Vitest", () => {
    const running = FILES.flatMap((file) =>
      tasksIn(read(file))
        .filter(([, body]) => RUNS_VITEST.test(body))
        .map(([name, body]) => ({ file, name, named: WHICH_RUN.test(body) })),
    );
    expect(running.length).toBeGreaterThan(5);
    expect(running.filter(({ named }) => !named)).toEqual([]);
  });

  // A whole path in what's run is in its hash, so no other worktree would ever take its pass (slice-031d).
  it("and what's run, are never by a whole path", () => {
    const whole = [...FILES, "moon.yml"].filter((file) =>
      /\$(?:workspace|project)Root|\$workingDir/u.test(read(file)),
    );
    expect(whole).toEqual([]);
  });

  it("are found lacking when either is left out", () => {
    expect(lacking(task(shownWords('"@group(sources)", "/packages/*/package.json"')))).toEqual([
      "built",
    ]);
    expect(
      lacking(task(shownWords('"@group(sources)", { project: "^", group: "sources" }'))),
    ).toEqual(["built"]);
  });
});
