import {
  appendFileSync,
  globSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { loadavg } from "node:os";
import { join, matchesGlob } from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";
import { devCheckNamesIn } from "../src/daily/devCheckFiles.ts";
import { listedReportSchema } from "../src/daily/testsListed.ts";
import { changedIn } from "../src/quick/changed.ts";
import { editedTests } from "../src/quick/edited.ts";
import {
  type EditedTest,
  type PackageName,
  packageNameSchema,
  quickRunSchema,
  scenarioSpanSchema,
  type TaskRan,
} from "../src/quick/quick.contract.ts";
import { tasksRan } from "../src/quick/ran.ts";
import { reachWith } from "../src/quick/reach.ts";
import {
  contractSumSchema,
  packageChanges,
  quickRunKeptSchema,
  runsIn,
  type Sums,
  tookBefore,
} from "../src/quick/runs.ts";
import { quickSaid } from "../src/quick/said.ts";
import { tasksToRun, testsLeftOut } from "../src/quick/tasks.ts";
import { testReportOf } from "../src/reports.ts";
import { ran as runIn } from "./quickRan.ts";

/**
 * `pnpm quick` (slice-031g): what a change is likeliest to break, between steps. Every static check, the unit tests of what
 * changed and of what uses a changed contract, each command's ordinary scenario, and the tests that were edited. moon's
 * graph and cache decide what's run; this asks git what changed, reads what came back, and says it. It never writes git.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..");
const NUMBERS = join(ROOT, ".check", "numbers");
const RUNS = join(NUMBERS, "quick-runs.jsonl");
const say = (line: string) => process.stdout.write(`${line}\n`);
const textOf = (path: string): string => {
  try {
    return readFileSync(join(ROOT, path), "utf8");
  } catch {
    return "";
  }
};
const right = async (command: string, args: readonly string[]): Promise<string> => {
  const { status, stdout, stderr } = await runIn(ROOT, command, args);
  if (status !== 0) throw new Error(`${command} ${args.join(" ")}: ${stderr}`);
  return stdout;
};

const { values, positionals } = parseArgs({
  options: { base: { type: "string", default: "main" } },
  allowPositionals: true,
});
const started = Date.now();

// ---- What there is

const manifestSchema = z.object({
  name: packageNameSchema,
  dependencies: z.record(z.string(), z.string()).default({}),
  devDependencies: z.record(z.string(), z.string()).default({}),
});
const packages = globSync("packages/*/package.json", { cwd: ROOT }).map((file) => {
  const { name, dependencies, devDependencies } = manifestSchema.parse(JSON.parse(textOf(file)));
  const uses = new Set(Object.keys({ ...dependencies, ...devDependencies }));
  return { name, folder: file.split("/").at(1) ?? "", uses };
});
const asked = positionals.map((name) => {
  const found = packages.find((one) => String(one.name) === name || one.folder === name);
  if (found === undefined)
    throw new Error(`no package ${name}: ${packages.map((one) => one.name).join(", ")}`);
  return found;
});
const moonFiles = globSync(["moon.yml", ".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT });
const names = devCheckNamesIn(
  Object.fromEntries(
    [...moonFiles, ".moon/workspace.yml", "package.json", "dev-checks.json"].map((file) => [
      file,
      textOf(file),
    ]),
  ),
);
const withUnitTests = new Set(names.placesNow["quick-unit"]?.map(String));
const withContract = new Set(names.placesNow.contract?.map(String));
const usersOf = (name: PackageName) =>
  packages
    .filter(({ uses, folder }) => uses.has(name) && withUnitTests.has(folder))
    .map((one) => one.name);

// ---- What's changed

const DIFF = ["diff", "--no-renames", "--no-color", "--no-ext-diff"];
const changedSince = async (base: string) => {
  const from = (await right("git", ["merge-base", base, "HEAD"])).trim();
  const [status, untracked, diff] = await Promise.all([
    right("git", [...DIFF, "--name-status", "-z", from]),
    right("git", ["ls-files", "--others", "--exclude-standard", "-z"]),
    right("git", ["-c", "core.quotepath=off", ...DIFF, "--unified=0", from]),
  ]);
  return changedIn(status, untracked, diff);
};
const inputsSchema = z.object({
  tasks: z.record(
    z.string(),
    z.record(
      z.string(),
      z.object({
        inputFiles: z.record(z.string(), z.unknown()).default({}),
        inputGlobs: z.record(z.string(), z.unknown()).default({}),
      }),
    ),
  ),
});
/** A package's settings are in its inputs too, and what they'd change isn't looked at. */
const SETTINGS = /^(?!docs\/|packages\/[^/]+\/)|\/(?:moon\.yml|package\.json|[^/]*config[^/]*)$/u;
const spansSchema = z.record(z.string(), z.array(scenarioSpanSchema));

const [files, inputs, spans] = await Promise.all([
  changedSince(values.base),
  right("moon", ["query", "tasks", "--id", "quick-unit"]).then(
    (text) => inputsSchema.parse(JSON.parse(text)).tasks,
  ),
  right("node", ["packages/dalbo/tests/tags/spans.ts"]).then((text) =>
    spansSchema.parse(JSON.parse(text)),
  ),
]);
/** The folder of the package whose unit tests read a file: its own, or the one that names it. */
const ownerOf = (path: string): string | undefined => {
  if (SETTINGS.test(path)) return undefined;
  const readers = Object.entries(inputs)
    .filter(([, tasks]) =>
      Object.values(tasks).some(({ inputFiles, inputGlobs }) => {
        const globs = Object.keys(inputGlobs);
        return (
          path in inputFiles ||
          (globs.some((glob) => !glob.startsWith("!") && matchesGlob(path, glob)) &&
            !globs.some((glob) => glob.startsWith("!") && matchesGlob(path, glob.slice(1))))
        );
      }),
    )
    .map(([folder]) => folder);
  return readers.find((folder) => path.startsWith(`packages/${folder}/`)) ?? readers[0];
};
const reachOf = reachWith((path) => ownerOf(path) !== undefined);
const inPackages = files.filter(({ path }) => reachOf(path) === "package");
const changedFolders = new Set([
  ...asked.map(({ folder }) => folder),
  ...inPackages.map(({ path }) => /^packages\/([^/]+)\//u.exec(path)?.[1] ?? ownerOf(path)),
]);
const changed = packages.filter(({ folder }) => changedFolders.has(folder)).map((one) => one.name);
const edited = editedTests(files, (path) => spans[path] ?? []);

/** Code no test is known for: in a package with no unit tests, or a bin, which coverage leaves out, that no test names. */
const tests = globSync("packages/*/tests/**/*.ts", { cwd: ROOT }).map((file) => textOf(file));
const noTestFor = inPackages
  .filter(({ path, lines }) => lines !== "deleted" && /^packages\/[^/]+\/(?:src|bin)\//u.test(path))
  .map(({ path }) => path)
  .filter((path) => {
    const [, folder = "", place, ...rest] = path.split("/");
    if (!withUnitTests.has(folder)) return true;
    return place === "bin" && !tests.some((text) => text.includes(`bin/${rest.join("/")}`));
  });

// ---- The runs

const moon = async (tasks: readonly TaskRan["task"][], more: readonly string[]) => {
  const report = join(ROOT, ".moon", "cache", "runReport.json");
  const begun = Date.now();
  const args = ["exec", "--on-failure", "continue", "--summary", "none", ...more, ...tasks];
  const { stdout, stderr } = await runIn(ROOT, "moon", args);
  appendFileSync(join(NUMBERS, "quick.log"), stdout + stderr);
  // moon's last report stays there where it didn't get as far as writing one.
  const written = (statSync(report, { throwIfNoEntry: false })?.mtimeMs ?? 0) >= begun;
  const all = tasksRan(written ? JSON.parse(readFileSync(report, "utf8")) : { actions: [] }, tasks);
  const wrong = new Set(all.filter(({ how }) => how === "failed").map(({ task }) => String(task)));
  for (const line of stdout.split("\n"))
    if (wrong.has(line.split(" | ", 1)[0]?.trim() ?? "")) say(line);
  if (!written) say(stderr);
  return all;
};
/** The edited tests, a run for each package and kind, one after another beside moon's. */
const runEdited = async (): Promise<readonly TaskRan[]> => {
  const runs = new Map<string, readonly string[]>();
  const add = (task: string, paths: readonly string[]) =>
    runs.set(task, [...(runs.get(task) ?? []), ...paths]);
  for (const test of edited) {
    if (test.is === "file") {
      const [, folder, ...rest] = test.path.split("/");
      add(`${folder}:${test.kind}`, [rest.join("/")]);
    } else {
      const from = `../../${test.path}`;
      add("dalbo:scenarios", test.is === "feature" ? [from] : test.at.map((at) => `${from}:${at}`));
    }
  }
  const all: unknown[] = [];
  for (const [task, paths] of runs) {
    const [folder = "", kind = ""] = task.split(":");
    say(`edited, on every store it could differ on: ${kind}: ${paths.join(" ")}`);
    const begun = Date.now();
    const report = join(NUMBERS, `quick-edited-${folder}-${kind}.json`);
    // Its own report, so the last whole run's isn't written over.
    const args = ["run", "--config", `vitest.${kind}.config.ts`, `--outputFile.json=${report}`];
    const { status, stdout, stderr } = await runIn(
      join(ROOT, "packages", folder),
      "vitest",
      [...args, ...paths],
      { DALBO_TEST_RUN: "daily" },
    );
    if (status !== 0) say(stdout + stderr);
    const how = status === 0 ? "passed" : status === null ? "not-started" : "failed";
    all.push({ task, how, took: (Date.now() - begun) / 1000 });
  }
  return quickRunSchema.shape.tasks.parse(all);
};
/** How many tests a task's report says ran. */
const testsRun = (folder: string, kind: Parameters<typeof testReportOf>[0]): number =>
  listedReportSchema
    .parse(JSON.parse(textOf(`packages/${folder}/${testReportOf(kind)}`)))
    .testResults.flatMap(({ assertionResults }) => assertionResults)
    .filter(({ status }) => status === "passed" || status === "failed").length;

if (files.length === 0 && asked.length === 0) {
  say(`quick: nothing has changed since ${values.base}`);
} else {
  mkdirSync(NUMBERS, { recursive: true });
  writeFileSync(join(NUMBERS, "quick.log"), "");
  const tasks = tasksToRun(names.scripts.check, names.placesNow);
  const afresh = tasks.filter((task) =>
    asked.some(({ folder }) => task === `${folder}:quick-unit` || task === `${folder}:contract`),
  );
  const inMoon = async () => {
    const forced = afresh.length === 0 ? [] : await moon(afresh, ["--force"]);
    const others = tasks.filter((task) => !afresh.includes(task));
    return [...forced, ...(await moon(others, []))];
  };
  const [byMoon, byEdit] = await Promise.all([inMoon(), runEdited()]);
  const took = (Date.now() - started) / 1000;

  const didRun = (kind: string) =>
    byMoon
      .filter(
        ({ task, how }) => task.endsWith(`:${kind}`) && (how === "passed" || how === "failed"),
      )
      .map(({ task }) => task.split(":", 1)[0] ?? "");
  const count = (kind: string, report: Parameters<typeof testReportOf>[0]) =>
    didRun(kind).reduce((sum, folder) => sum + testsRun(folder, report), 0);
  const scenarios = count("scenarios-quick", "scenarios-quick");
  const thatRun = Object.values(spans).flat();
  const all = thatRun.filter(({ is, runs }) => is === "scenario" && runs).length;
  const sums: Sums = Object.fromEntries(
    packages.flatMap(({ name, folder }) => {
      const sum = contractSumSchema.safeParse(textOf(`packages/${folder}/.check/contract.sum`));
      return withContract.has(folder) && sum.success ? [[name, sum.data]] : [];
    }),
  );
  const before = runsIn(textOf(".check/numbers/quick-runs.jsonl"));
  const run = quickRunSchema.parse({
    changes: packageChanges(changed, usersOf, sums, before),
    tasks: [...byMoon, ...byEdit],
    unitTests: count("quick-unit", "unit"),
    scenarios,
    edited: edited satisfies readonly EditedTest[],
    notLookedAt: files.map(({ path }) => path).filter((path) => reachOf(path) === "not-looked-at"),
    noTestFor,
    coverage: null,
    notRun: testsLeftOut(names.scripts.check, names.placesNow).map((task) => ({
      task,
      tests: task === "dalbo:scenarios" ? all - scenarios : null,
    })),
    took,
  });
  const { lines, exit } = quickSaid(run, tookBefore(before, changed));
  for (const line of lines) say(line);
  const kept = quickRunKeptSchema.parse({
    at: new Date(started).toISOString(),
    packages: changed,
    right: exit === 0,
    took,
    load: loadavg()[0],
    cached: byMoon.filter(({ how }) => how === "cached").map(({ task }) => task),
    sums,
  });
  appendFileSync(RUNS, `${JSON.stringify(kept)}\n`);
  process.exitCode = exit;
}
