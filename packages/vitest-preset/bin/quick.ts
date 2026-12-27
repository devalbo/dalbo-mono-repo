import { appendFileSync, globSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { shownWords } from "dalbo-brands";
import { editedTests } from "../src/quick/edited.ts";
import { noTestKnown } from "../src/quick/owner.ts";
import {
  branchSchema,
  changedPathSchema,
  folderSchema,
  quickRunSchema,
} from "../src/quick/quick.contract.ts";
import { coverageSeen } from "../src/quick/ran.ts";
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
import type { testReportOf } from "../src/reports.ts";
import {
  changedSince,
  names,
  ownerOf,
  packages,
  ROOT,
  spansNow,
  testsKept,
  textOf,
  usersOf,
  withContract,
  withUnitTests,
} from "./quick/given.ts";
import { begin, moon, NUMBERS, runEdited, say, testsRun } from "./quick/runs.ts";

/**
 * `pnpm quick` (slice-031g): what a change is likeliest to break, between steps. Every static check, the unit tests of what
 * changed and of what uses a changed contract, each command's ordinary scenario, and the tests that were edited. moon's
 * graph and cache decide what's run; this asks git what changed, reads what came back, and says it. It never writes git.
 */

const { values, positionals } = parseArgs({
  options: { base: { type: "string", default: "main" } },
  allowPositionals: true,
});
const started = Date.now();

const asked = positionals.map((name) => {
  const found = packages.find((one) => String(one.name) === name || one.folder === name);
  if (found === undefined)
    throw new Error(`no package ${name}: ${packages.map((one) => one.name).join(", ")}`);
  return found;
});
const [files, owner, spans, tested] = await Promise.all([
  changedSince(branchSchema.parse(values.base)),
  ownerOf(),
  spansNow(),
  testsKept(branchSchema.parse(values.base)),
]);
const reachOf = reachWith((path) => owner(path) !== undefined);
const inPackages = files.filter(({ path }) => reachOf(path) === "package");
const changedFolders = new Set([
  ...asked.map(({ folder }) => folder),
  ...inPackages.map(({ path }) => /^packages\/([^/]+)\//u.exec(path)?.[1] ?? owner(path)),
]);
const changed = packages.filter(({ folder }) => changedFolders.has(folder)).map((one) => one.name);
const edited = editedTests(files, (path) => spans[path] ?? []);

const tests = globSync("packages/*/tests/**/*.ts", { cwd: ROOT }).map((file) => textOf(file));
const noTestFor = inPackages
  .filter(({ path, lines }) => lines !== "deleted" && noTestKnown(path, withUnitTests, tests))
  .map(({ path }) => path);

if (files.length === 0 && asked.length === 0) {
  say(shownWords(`quick: nothing has changed since ${values.base}`));
} else {
  begin();
  const tasks = tasksToRun(names.placesNow, withContract);
  const afresh = tasks.filter((task) =>
    asked.some(({ folder }) => task === `${folder}:quick-unit` || task === `${folder}:contract`),
  );
  const inMoon = async () => {
    const forced = afresh.length === 0 ? [] : await moon(afresh, ["--force"]);
    const others = tasks.filter((task) => !afresh.includes(task));
    return [...forced, ...(await moon(others, []))];
  };
  const [byMoon, byEdit] = await Promise.all([inMoon(), runEdited(edited)]);
  const took = (Date.now() - started) / 1000;

  const didRun = (kind: "quick-unit" | "scenarios-quick") =>
    byMoon
      .filter(
        ({ task, how }) => task.endsWith(`:${kind}`) && (how === "passed" || how === "failed"),
      )
      .map(({ task }) => folderSchema.parse(task.split(":", 1)[0]));
  const count = (kind: Parameters<typeof didRun>[0], report: Parameters<typeof testReportOf>[0]) =>
    didRun(kind).reduce((sum, folder) => sum + testsRun(folder, report), 0);
  const scenarios = count("scenarios-quick", "scenarios-quick");
  const thatRun = Object.values(spans).flat();
  const all = thatRun.filter(({ is, runs }) => is === "scenario" && runs).length;
  const sums: Sums = Object.fromEntries(
    packages.flatMap(({ name, folder }) => {
      const sum = contractSumSchema.safeParse(textOf(`packages/${folder}/.check/contract.sum`));
      return withContract.some((one) => String(one) === folder) && sum.success
        ? [[name, sum.data]]
        : [];
    }),
  );
  const before = runsIn(textOf(".check/numbers/quick-runs.jsonl"));
  const run = quickRunSchema.parse({
    changes: packageChanges(changed, usersOf, sums, before),
    tasks: [...byMoon, ...byEdit],
    unitTests: count("quick-unit", "unit"),
    scenarios,
    edited,
    notLookedAt: files.map(({ path }) => path).filter((path) => reachOf(path) === "not-looked-at"),
    noTestFor,
    coverage: coverageSeen(
      byMoon
        .filter(({ task, how }) => task.endsWith(":quick-unit") && how === "passed")
        .map(({ task }) => `packages/${task.split(":", 1)[0]}/.check/coverage-quick`)
        .map((folder): unknown => JSON.parse(textOf(`${folder}/coverage-summary.json`))),
      changedPathSchema.parse(ROOT),
    ),
    notRun: testsLeftOut(names.placesNow).map((task) => ({
      task,
      tests: task === "dalbo:scenarios" ? all - scenarios : null,
    })),
    took,
    notTold: withContract.flatMap((name) => {
      const why = textOf(`packages/${name}/.check/contract.why`).trim();
      return why === "" ? [] : [{ package: name, why }];
    }),
  });
  const { lines, exit } = quickSaid(run, tookBefore(before, changed));
  for (const line of [...lines, ...tested.lines]) say(line);
  // A test that failed, before what couldn't be looked at. A test gone is said and fails nothing (slice-047f, Design 4).
  const ended = exit === 1 ? 1 : Math.max(exit, tested.exit);
  const kept = quickRunKeptSchema.parse({
    at: new Date(started).toISOString(),
    packages: changed,
    right: ended === 0,
    took,
    load: loadavg()[0],
    cached: byMoon.filter(({ how }) => how === "cached").map(({ task }) => task),
    sums,
  });
  appendFileSync(join(NUMBERS, "quick-runs.jsonl"), `${JSON.stringify(kept)}\n`);
  process.exitCode = ended;
}
