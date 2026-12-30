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
type Wanted = "coverage" | "quick-unit" | "lint" | "contract";
/** One task's text in a file of them, nothing where it isn't there. */
const bodyIn = (file: (typeof FILES)[number], wanted: Wanted) =>
  tasksIn(read(file)).find(([name]) => String(name) === wanted)?.[1] ?? shownWords("");
/** All that `pattern` finds in a text: each file of ours, by what's round it. */
const filesNamed = (text: ShownWords, pattern: Readonly<RegExp>) =>
  [...text.matchAll(pattern)].map(([file]) => file);

describe("a task's inputs", () => {
  it("name, beside its own code, that of the packages it depends on, and every manifest", () => {
    // Arrange
    const all = FILES.map((file) => ({ file, text: read(file) }));

    // Assert
    expect(
      all.flatMap(({ file, text }) => lacking(text).map((name) => `${file}: ${name}`)),
    ).toStrictEqual([]);

    // Arrange
    const readers = all.flatMap(({ text }) =>
      tasksIn(text)
        .filter(([, body]) => OWN_CODE.test(body))
        .map(([name]) => name),
    );

    // Assert
    expect(readers.toSorted()).toStrictEqual([
      "coverage",
      "integration",
      "integration",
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

/** The folders a package gives others an entry in, by its manifest; and those its `sources` name, `src/` where it says none. */
const entryFolders = (manifest: ShownWords) => {
  const entries = /"exports": \{[^}]*\}/u.exec(manifest)?.[0] ?? "";
  return filesNamed(shownWords(entries), /(?<=": "\.\/)[\w-]+(?=\/)/gu);
};
const sourceFolders = (moon: ShownWords) => {
  const sources = /^ {2}sources: \[.*\]$/mu.exec(moon)?.[0] ?? '"src/**/*"';
  return filesNamed(shownWords(sources), /(?<=")[\w-]+(?=\/\*\*\/\*")/gu);
};

describe("what a package's `sources` name, which others' checks run again for", () => {
  // Named in `src/` alone, what starts git could be broken and every check of it still pass from the cache (cl-rv1/1090#1).
  it("are every folder it gives an entry in", () => {
    // Arrange
    const all = globSync("packages/*/package.json", { cwd: ROOT }).map((manifest) => ({
      manifest,
      entries: entryFolders(read(manifest)),
      named: sourceFolders(read(manifest.replace("package.json", "moon.yml"))),
    }));

    // Act
    const unnamed = all.flatMap(({ manifest, entries, named }) =>
      entries.filter((folder) => !named.includes(folder)).map((folder) => `${manifest}: ${folder}`),
    );

    // Assert
    expect(new Set(all.flatMap(({ entries }) => entries))).toStrictEqual(
      new Set<(typeof FILES)[number]>(["bin", "shared-test", "src"]),
    );
    expect(unnamed).toStrictEqual([]);
  });
});

describe("the folders of tests a unit run's inputs leave out", () => {
  // moon's files can't import, so they're written there, and held to the kinds here (slice-047g).
  it.each<[file: (typeof FILES)[number], wanted: Wanted]>([
    [".moon/tasks/checks.yml", "coverage"],
    [".moon/tasks/quick.yml", "quick-unit"],
  ])("are every kind's with a folder but its own: %s, %s", (file, wanted) => {
    // Act
    const left = filesNamed(bodyIn(file, wanted), /(?<="!tests\/)[\w-]+(?=\/\*\*\/\*")/gu);

    // Assert
    const kinds = kindWithFolderSchema.exclude(["unit"]).options;
    expect(new Set(left)).toStrictEqual(new Set(kinds.map(String)));
  });
});

describe("what moon is told of a file one task reads or writes by name", () => {
  // One left out, a changed kind of test would pass the lint from the cache (slice-047g).
  it("is, for lint, every file of ours that its config is made from", () => {
    // Arrange
    const lint = bodyIn(".moon/tasks/checks.yml", "lint");
    const inputs = filesNamed(lint, /(?<="\/)packages\/[^"]+(?=")/gu);

    // Act
    const from = filesNamed(read("oxlint.config.ts"), /(?<=from "#)packages\/[^"]+(?=")/gu);
    const unnamed = from.filter((file) => !inputs.some((input) => matchesGlob(file, input)));

    // Assert
    expect(from.length).toBeGreaterThan(1);
    expect(unnamed).toStrictEqual([]);
  });

  // One left out isn't there from the cache, so `quick` would say nothing of a contract that can't be told.
  it("is, for contract, both the files it writes", () => {
    // Act
    const body = bodyIn(".moon/tasks/quick.yml", "contract");

    // Assert
    expect(body).toContain('outputs: [".check/contract.sum", ".check/contract.why"]');
  });
});

/** What each of our checkers reads by: its program, its package's code, what prints for all of them (slice-023h), and what tells them of version control (slice-066a). */
const PROGRAM = /packages\/(?<folder>[\w-]+)\/bin\/\w+\.ts/u;
const readBy = (body: ShownWords) => {
  const [program, folder] = PROGRAM.exec(body.slice(0, body.indexOf("inputs:"))) ?? [];
  return program === undefined
    ? []
    : [
        program,
        `packages/${String(folder)}/src/planted.ts`,
        "packages/brands/src/planted.ts",
        "packages/brands/bin/printReport.ts",
        "packages/facts/src/planted.ts",
        "packages/version-control/src/planted.ts",
        "packages/version-control-git/src/planted.ts",
        "packages/version-control-git/bin/planted.ts",
      ];
};
/** The root's tasks that run a program of ours and would take a pass made by other code than there is. */
const passedByOld = (text: ShownWords): readonly ShownWords[] =>
  tasksIn(text).flatMap(([name, body]) => {
    const globs = [...body.matchAll(/"\/(?<glob>[^"]+)"/gu)].flatMap(
      ({ groups }) => groups?.glob ?? [],
    );
    return readBy(body)
      .filter((path) => !globs.some((glob) => matchesGlob(path, glob)))
      .map((path) => shownWords(`${name}: ${path}`));
  });

/** The tasks of a file that rerun for the root's lint config, and not for where its `#packages/…` are. */
const withoutImports = (text: ShownWords): readonly ShownWords[] =>
  tasksIn(text).flatMap(([name, body]) => {
    const globs = filesNamed(body, /(?<="\/)[^"]+(?=")/gu);
    const names = (file: (typeof FILES)[number]) => globs.some((glob) => matchesGlob(file, glob));
    return names("oxlint.config.ts") && !names("package.json") ? [name] : [];
  });
/** Those that only read its text, as any file's, and never load what it imports. */
const READ_IT_AS_TEXT = ["code-smells", "naked-types", "one-way-to-home", "starts-git"];

describe("the inputs of a task that loads the lint's config, or compiles it", () => {
  // One left out would pass from the cache with `#packages/…` broken (slice-056).
  it("name the root's manifest, whose `imports` say where the config's own are", () => {
    // Act
    const lacks = [...FILES, "moon.yml"].flatMap((file) => withoutImports(read(file)));

    // Assert
    expect(lacks.toSorted()).toStrictEqual(READ_IT_AS_TEXT);
  });
});

describe("a checker's inputs", () => {
  it("name its own code, and what prints for it", () => {
    // Arrange
    const uncached = /^ {2}[\w-]+:\n(?: {4}.*\n)* {6}cache: false\n/gmu;
    const cached = shownWords(read("moon.yml").replaceAll(uncached, ""));

    // Act
    const lacks = passedByOld(cached);

    // Assert
    expect(tasksIn(cached).filter(([, body]) => readBy(body).length > 0).length).toBeGreaterThan(9);
    expect(lacks).toStrictEqual([]);
  });

  it("are found lacking where one isn't there", () => {
    // Arrange
    const inputs =
      '["/packages/{facts,limits,version-control*}/**/*", "/packages/brands/src/**/*"]';
    const planted = `tasks:\n  sizes:\n    args: ["packages/limits/bin/a.ts"]\n    inputs: ${inputs}\n`;

    // Act
    const lacks = passedByOld(shownWords(planted));

    // Assert
    expect(lacks).toStrictEqual(["sizes: packages/brands/bin/printReport.ts"]);
  });
});

describe("a task's inputs, for what runs and where", () => {
  it("name which run it is, in every task that runs Vitest", () => {
    // Arrange
    const running = FILES.flatMap((file) =>
      tasksIn(read(file))
        .filter(([, body]) => RUNS_VITEST.test(body))
        .map(([name, body]) => ({ file, name, named: WHICH_RUN.test(body) })),
    );

    // Assert
    expect(running.length).toBeGreaterThan(5);
    expect(running.filter(({ named }) => !named)).toStrictEqual([]);
  });

  // A whole path in what's run is in its hash, so no other worktree would ever take its pass (slice-031d).
  it("and what's run, are never by a whole path", () => {
    // Arrange
    const whole = [...FILES, "moon.yml"].filter((file) =>
      /\$(?:workspace|project)Root|\$workingDir/u.test(read(file)),
    );

    // Assert
    expect(whole).toStrictEqual([]);
  });

  it("are found lacking when either is left out", () => {
    // Act, Assert
    expect(
      lacking(task(shownWords('"@group(sources)", "/packages/*/package.json"'))),
    ).toStrictEqual(["built"]);
    expect(
      lacking(task(shownWords('"@group(sources)", { project: "^", group: "sources" }'))),
    ).toStrictEqual(["built"]);
  });
});
