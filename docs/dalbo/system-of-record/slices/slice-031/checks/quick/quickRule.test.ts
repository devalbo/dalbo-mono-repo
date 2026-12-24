import { globSync, readFileSync } from "node:fs";
import { dirname, join, matchesGlob } from "node:path";
import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  quickWorkspace,
  type Ran,
  type TasksText,
  tasksTextSchema,
} from "../../helpers/quick/moonRule.ts";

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
const DALBO = read(ourFileSchema.parse("packages/dalbo/moon.yml"));

const ALL: readonly Ran[] = ["brands", "dalbo", "store-sqlite"];
/** Each file changed in turn, and whose unit tests are to run. */
const CHANGES: readonly (readonly [file: unknown, whose: readonly Ran[]])[] = [
  ["packages/store-sqlite/src/inside.ts", ["store-sqlite"]],
  ["packages/store-sqlite/src/index.ts", ["dalbo", "store-sqlite"]],
  ["packages/store-sqlite/shared-test/index.ts", ["dalbo", "store-sqlite"]],
  ["packages/store-sqlite/src/migrations/one.sql", ["dalbo", "store-sqlite"]],
  // dalbo names store-sqlite alone, whose contract is built on brands' (cl-rv1/390#2).
  ["packages/brands/src/index.ts", ALL],
  ["packages/dalbo/tests/a.test.ts", ["dalbo"]],
  ["packages/store-sqlite/bin/a.ts", ["store-sqlite"]],
];

/** Every change that ran other tests than it should, with what it ran. */
const wrongUnder = async (tasks: TasksText, dalbo = DALBO): Promise<readonly ShownWords[]> => {
  const { write, ran } = quickWorkspace(tasks, dalbo);
  const wrong: ShownWords[] = [];
  const held = async (what: unknown, whose: readonly Ran[]): Promise<void> => {
    const found = await ran();
    if (found.join() !== whose.join()) {
      wrong.push(shownWords(`${String(what)}: ${found.join(" ") || "none"}`));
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

describe.concurrent("the quick tasks, as moon runs them", () => {
  it("test a package's users when its contract changed, and not when its internals did", async () => {
    expect(await wrongUnder(QUICK)).toEqual([]);
  });

  it("are found wrong where dalbo adds every package's src to its inputs", async () => {
    const added = DALBO.replace(/^( {2}quick-unit:\n {4}inputs: \[)/mu, `$1 "${EVERY_SRC}",`);
    expect(added).not.toBe(DALBO);
    expect(await wrongUnder(QUICK, tasksTextSchema.parse(added))).toEqual([
      "packages/store-sqlite/src/inside.ts: dalbo store-sqlite",
    ]);
  });

  it.each([
    [
      "the output a folder",
      /outputs: \["\.check\/contract\.sum"\]/u,
      'outputs: [".check/contract"]',
    ],
    [
      "the output a glob",
      /outputs: \["\.check\/contract\.sum"\]/u,
      'outputs: [".check/contract/**/*"]',
    ],
    ["users waiting by the whole hash", /cacheStrategy: "outputs"/gu, 'cacheStrategy: "hash"'],
  ])("are found wrong with %s", async (_slip, from, to) => {
    const wrong = await wrongUnder(slipped(from, shownWords(to)));
    expect(wrong).not.toEqual([]);
    // Wrong by the slip, and not for moon having run nothing at all.
    expect(wrong.join("\n")).not.toContain("first:");
  });
});

/**
 * Left out of dalbo's `quick-unit` though `coverage` has it: with it, a change inside any package runs dalbo's tests. One
 * test reads it, `stepsCounted.test.ts`, which `pnpm check` runs for such a change.
 */
const EVERY_SRC = "/packages/*/src/**/*";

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
  return [...inputs.replaceAll(/\{[^}]*\}/gu, "").matchAll(/"([^"]+)"/gu)]
    .map(([, input = ""]) => shownWords(input))
    .toSorted();
};

/** `files`, from the repo's root, and every file of ours each imports by its path, and those, each once. */
const withImports = (files: readonly OurFile[]): readonly OurFile[] => {
  const all = new Set(files);
  // A Set gives what's added to it while it's gone over.
  for (const file of all) {
    for (const [, from = ""] of read(file).matchAll(/from "(\.{1,2}\/[^"]+)"/gu)) {
      all.add(ourFileSchema.parse(join(dirname(file), from)));
    }
  }
  return [...all];
};

describe("the quick tasks' inputs", () => {
  it("are, for quick-unit, all of coverage's own, but which run it is", () => {
    const groups = new Map<unknown, unknown>([
      ["@group(sources)", "src/**/*"],
      ["@group(tests)", "tests/**/*"],
    ]);
    const wanted = inputsOf(read(ourFileSchema.parse(".moon/tasks/checks.yml")), "coverage")
      .filter((input) => String(input) !== "$DALBO_TEST_RUN")
      .map((input) => groups.get(input) ?? input);
    expect(wanted.length).toBeGreaterThan(5);
    expect(inputsOf(QUICK, "quick-unit")).toEqual(expect.arrayContaining(wanted));
  });

  it("are, for quick-unit, all that a package adds to coverage's, but every package's src", () => {
    const adding = globSync("packages/*/moon.yml", { cwd: ROOT })
      .map((path) => ourFileSchema.parse(path))
      .filter((path) => inputsOf(read(path), "coverage").length > 0);
    expect(adding.length).toBeGreaterThan(1);
    for (const path of adding) {
      expect([path, inputsOf(read(path), "quick-unit")]).toEqual([
        path,
        inputsOf(read(path), "coverage").filter((input) => String(input) !== EVERY_SRC),
      ]);
    }
  });

  it("have, for contract, the script it runs and all that imports: mended, it writes every fingerprint again", () => {
    // By its path from a package, as moon runs it: a whole one is in the hash, and no other worktree would take its pass.
    const scripts = [
      ...taskIn(QUICK, "contract").matchAll(/^ {4}script: "node (\.\.\/[\w./-]+)"$/gmu),
    ].map(([, script = ""]) => ourFileSchema.parse(join("packages", "any", script)));
    expect(scripts.length).toBeGreaterThan(0);
    const inputs = inputsOf(QUICK, "contract").map((input) => input.replace(/^\//u, ""));
    const unnamed = withImports(scripts).filter(
      (file) => !inputs.some((input) => matchesGlob(file, input)),
    );
    expect(unnamed).toEqual([]);
  });
});
