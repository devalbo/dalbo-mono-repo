import { globSync, readFileSync } from "node:fs";
import { dirname, join, matchesGlob } from "node:path";
import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  type InWorkspace,
  quickWorkspace,
  type Ran,
  type TasksText,
  tasksTextSchema,
} from "#tests/helpers/quick/moonRule.ts";

/**
 * QUICK-01 (slice-031g): what uses a package is tested when its contract changed, not when its internals did. By what
 * moon runs, since each way this has gone wrong passed from the cache and said nothing.
 */

/** A file of ours, from the repo's root. */
const ourFileSchema = defaultBranded("OurFile", z.string().min(1)).schema();
type OurFile = Inferred<typeof ourFileSchema>;

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const read = (path: OurFile): TasksText =>
  tasksTextSchema.parse(readFileSync(join(ROOT, path), "utf8"));
const QUICK = read(ourFileSchema.parse(".moon/tasks/quick.yml"));
const DALBOS = read(ourFileSchema.parse("packages/dalbo/moon.yml"));

const ALL: readonly Ran[] = ["brands", "dalbo", "store-sqlite"];
/** Each file changed in turn, and whose unit tests are to run. */
const CHANGES: readonly (readonly [file: InWorkspace, whose: readonly Ran[]])[] = [
  ["packages/store-sqlite/src/inside.ts", ["store-sqlite"]],
  ["packages/store-sqlite/src/index.ts", ["dalbo", "store-sqlite"]],
  ["packages/store-sqlite/shared-test/index.ts", ["dalbo", "store-sqlite"]],
  ["packages/store-sqlite/src/migrations/one.sql", ["dalbo", "store-sqlite"]],
  // dalbo names store-sqlite alone, whose contract is built on brands' (cl-rv1/390#2).
  ["packages/brands/src/index.ts", ALL],
  ["packages/dalbo/tests/a.test.ts", ["dalbo"]],
  ["packages/store-sqlite/bin/a.ts", ["store-sqlite"]],
];

/**
 * What `coverage` adds and `quick-unit` doesn't, by a package's `moon.yml`: every package's code, which `dalbo`'s stress tests
 * read for the steps a killed writer has. As an input it'd run all of dalbo's unit tests for a change inside any package,
 * so those wait for `pnpm check` (cl-rp1/485#1).
 */
const EVERY_SRC = "/packages/*/src/**/*";
const DALBOS_OWN = ourFileSchema.parse("packages/dalbo/moon.yml");
const notInQuick = (file: OurFile): readonly ShownWords[] =>
  file === DALBOS_OWN ? [shownWords(EVERY_SRC)] : [];

/** Every change that ran other tests than it should, with what it ran. */
const wrongUnder = async (
  tasks: TasksText,
  dalbos: typeof DALBOS,
): Promise<readonly ShownWords[]> => {
  const { write, ran } = quickWorkspace(tasks, dalbos);
  const wrong: ShownWords[] = [];
  const held = async (what: InWorkspace, whose: readonly Ran[]): Promise<void> => {
    const found = await ran();
    if (found.join(",") !== whose.join(",")) {
      wrong.push(shownWords(`${what}: ${found.join(" ") || "none"}`));
    }
  };
  await held("first", ALL);
  await held("again", []);
  // One after another: each change is on top of the last.
  await CHANGES.reduce(async (before, [file, whose]) => {
    await before;
    write(file, "changed\n");
    await held(file, whose);
  }, Promise.resolve());
  return wrong;
};

/** `QUICK` with `from` as `to`: a slip of its own, so it fails where the text isn't there. */
const slipped = (from: RegExp, to: ShownWords): TasksText => {
  const text = QUICK.replace(from, to);
  expect(text).not.toBe(QUICK);
  return tasksTextSchema.parse(text);
};

/**
 * How long each may take, by what it does: moon started once a change, and twice before them. A start takes under a second
 * by itself, and has gone past 1.7 s beside a whole check: ten is one that's stuck.
 */
const limitSchema = counted("a time limit, in milliseconds", z.number().int().positive());
const MOON_START_MS = limitSchema.parse(10_000);
const timeout = (CHANGES.length + 2) * MOON_START_MS;

describe.concurrent("the quick tasks, as moon runs them", { timeout }, () => {
  it("test a package's users when its contract changed, and not when its internals did", async () => {
    // Act, Assert
    await expect(wrongUnder(QUICK, DALBOS)).resolves.toStrictEqual([]);
  });

  it.each([
    ["the output a folder", /outputs: \["\.check\/contract\.sum"/u, 'outputs: [".check/contract"'],
    [
      "the output a glob",
      /outputs: \["\.check\/contract\.sum"/u,
      'outputs: [".check/contract/**/*"',
    ],
    ["users waiting by the whole hash", /cacheStrategy: "outputs"/gu, 'cacheStrategy: "hash"'],
  ])("are found wrong with %s", async (_slip, from, to) => {
    // Act
    const wrong = await wrongUnder(slipped(from, shownWords(to)), DALBOS);

    // Assert
    expect(wrong.length).toBeGreaterThan(0);
    // Wrong by the slip, and not for moon having run nothing at all.
    expect(wrong.join("\n")).not.toContain("first:");
  });

  it("are found wrong with every package's code an input of dalbo's", async () => {
    // Arrange
    const [before = "", after = ""] = DALBOS.split("  quick-unit:\n    inputs: [\n");
    const added = `${before}  quick-unit:\n    inputs: [\n        "${EVERY_SRC}",\n${after}`;

    // Act, Assert
    await expect(wrongUnder(QUICK, tasksTextSchema.parse(added))).resolves.toStrictEqual([
      "packages/store-sqlite/src/inside.ts: dalbo store-sqlite",
    ]);
  });
});

type Task = "contract" | "coverage" | "quick-unit";
/** A task as it's written in a file of them; nothing where it isn't there. */
const taskIn = (text: TasksText, task: Task) =>
  text.split(/^ {2}(?=[\w-]+:$)/mu).find((part) => part.startsWith(`${task}:\n`)) ?? "";
/** A task's inputs, sorted, but another package's; none where it names none. */
const inputsOf = (text: TasksText, task: Task): readonly ShownWords[] => {
  const inputs =
    taskIn(text, task)
      .split(/^ {4}inputs:/mu)[1]
      ?.split("]")[0] ?? "";
  return [...inputs.replaceAll(/\{[^}]*\}/gu, "").matchAll(/"[^"]+"/gu)]
    .map(([input]) => shownWords(input.slice(1, -1)))
    .toSorted();
};

/** Each file of ours that one imports by its path. */
const importedBy = (file: OurFile): readonly OurFile[] => {
  const text = read(file);
  const beside = [...text.matchAll(/(?<=from ")\.{1,2}\/[^"]+(?=")/gu)].map(([path]) =>
    join(dirname(file), path),
  );
  // One by `#src/`, from its own package's folder.
  const own = file.split("/").slice(0, 2);
  const bySource = [...text.matchAll(/(?<=from "#)src\/[^"]+(?=")/gu)].map(([path]) =>
    join(...own, path),
  );
  return [...beside, ...bySource].map((path) => ourFileSchema.parse(path));
};
/** `files`, from the repo's root, and every file of ours each imports by its path, and those, each once. */
const withImports = (files: readonly OurFile[]): readonly OurFile[] => {
  const all = new Set(files);
  // A Set gives what's added to it while it's gone over.
  for (const file of all) {
    for (const one of importedBy(file)) all.add(one);
  }
  return [...all];
};

/** The groups of files `checks.yml` names, as `quick.yml` writes them out. */
const GROUPS: ReadonlyMap<ShownWords, ShownWords> = new Map([
  [shownWords("@group(sources)"), shownWords("src/**/*")],
  [shownWords("@group(tests)"), shownWords("tests/**/*")],
]);
const writtenOut = (input: ShownWords) => GROUPS.get(input) ?? input;

describe("the quick tasks' inputs", () => {
  it("are, for quick-unit, all of coverage's own, but which run it is", () => {
    // Arrange
    const wanted = inputsOf(read(ourFileSchema.parse(".moon/tasks/checks.yml")), "coverage")
      .filter((input) => String(input) !== "$DALBO_TEST_RUN")
      .map((input) => writtenOut(input));

    // Assert
    expect(wanted.length).toBeGreaterThan(5);
    expect(inputsOf(QUICK, "quick-unit")).toStrictEqual(expect.arrayContaining(wanted));
  });

  it("are, for quick-unit, all that a package adds to coverage's, but every package's code", () => {
    // Arrange
    const adding = globSync("packages/*/moon.yml", { cwd: ROOT })
      .map((path) => ourFileSchema.parse(path))
      .filter((path) => inputsOf(read(path), "coverage").length > 0);

    // Assert
    expect(adding.length).toBeGreaterThan(1);
    for (const path of adding) {
      const wanted = inputsOf(read(path), "coverage");
      const waits = notInQuick(path);
      const left = wanted.filter((input) => !waits.includes(input));
      expect([path, wanted.length - left.length]).toStrictEqual([path, waits.length]);
      expect([path, inputsOf(read(path), "quick-unit")]).toStrictEqual([path, left]);
    }
  });
});

describe("the quick tasks' inputs, for contract", () => {
  it("have, for contract, the script it runs and all that imports: mended, it writes every fingerprint again", () => {
    // Arrange
    // By its path from a package, as moon runs it: a whole one is in the hash, and no other worktree would take its pass.
    const scripts = [
      ...taskIn(QUICK, "contract").matchAll(/(?<=^ {4}script: "node )\.\.\/[\w./-]+(?="$)/gmu),
    ].map(([script]) => ourFileSchema.parse(join("packages", "any", script)));

    // Assert
    expect(scripts.length).toBeGreaterThan(0);
    expect(withImports(scripts)).toContain("packages/vitest-preset/src/tags/kinds.contract.ts");
    const inputs = inputsOf(QUICK, "contract").map((input) => input.replace(/^\//u, ""));
    const unnamed = withImports(scripts).filter(
      (file) => !inputs.some((input) => matchesGlob(file, input)),
    );
    expect(unnamed).toStrictEqual([]);
  });
});
