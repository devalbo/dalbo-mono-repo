import { spawn } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { kindsNoCheckRuns } from "#src/daily/devCheckFiles.ts";
import { configFileSchema, kindOfConfig } from "#src/daily/kinds.ts";
import {
  listedFromSchema,
  type Listed,
  listedReportSchema,
  listingFaults,
  listingLines,
  loadedSaid,
} from "#src/daily/testsListed.ts";
import { ONLY_LISTS } from "#src/pool/withWorkers.ts";

/**
 * `pnpm tests:list` (slice-031e): every test of every kind, by a run of each package's config that skips every body.
 * Not `vitest list`, which has an Outline once and not a row each, and none of a contract suite's.
 * **`--no-check-runs`** is `pnpm check`'s `tests-load` (slice-047c): only the kinds no check runs, so one of theirs that can't
 * load fails there, and how many there are in place of each.
 */

/** This repo, or the one given: its own test lists a small one. */
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { "no-check-runs": { type: "boolean", default: false } },
});
const ROOT = positionals[0] ?? join(import.meta.dirname, "..", "..", "..");
const NOTHING_HAS = "a name no test has";
/** Each Vitest takes every core for a moment, so no more. */
const AT_ONCE = 2;

const kinds = values["no-check-runs"]
  ? kindsNoCheckRuns(readFileSync(join(ROOT, "package.json"), "utf8"))
  : null;
const configs = globSync("packages/*/vitest*.config.ts", { cwd: ROOT })
  .filter((config) => kinds?.includes(kindOfConfig(configFileSchema.parse(config))) ?? true)
  .toSorted();
const reports = mkdtempSync(join(tmpdir(), "dalbo-tests-list-"));

const listed = async (
  config: (typeof configs)[number],
  at: (typeof configs)["length"],
): Promise<Listed> => {
  const report = join(reports, `${at}.json`);
  const args = [
    "run",
    "--config",
    join(ROOT, config),
    "-t",
    NOTHING_HAS,
    "--coverage.enabled=false",
  ];
  // The report's own file, so the last real run's isn't written over.
  const child = spawn("vitest", [...args, "--reporter=json", `--outputFile.json=${report}`], {
    cwd: join(ROOT, dirname(config)),
    env: { ...process.env, DALBO_TEST_RUN: "daily", [ONLY_LISTS]: "1" },
    stdio: ["ignore", "ignore", "pipe"],
  });
  let stderr = "";
  child.stderr.on("data", (chunk: Buffer) => {
    stderr += chunk.toString();
  });
  await new Promise((resolve) => {
    child.on("close", resolve);
  });
  try {
    return {
      kind: kindOfConfig(configFileSchema.parse(config)),
      report: listedReportSchema.parse(JSON.parse(readFileSync(report, "utf8"))),
    };
  } catch (error) {
    throw new Error(`${config} listed no tests: ${stderr}`, { cause: error });
  }
};

try {
  const all: Listed[] = [];
  const left = [...configs.entries()];
  const working = async (): Promise<void> => {
    for (let next = left.shift(); next !== undefined; next = left.shift())
      all.push(await listed(next[1], next[0]));
  };
  await Promise.all(Array.from({ length: AT_ONCE }, working));
  const faults = listingFaults(all);
  const { passed, lines } =
    kinds === null
      ? {
          passed: faults.length === 0,
          lines: faults.length > 0 ? faults : listingLines(all, listedFromSchema.parse(ROOT)),
        }
      : loadedSaid(kinds, all);
  for (const line of lines) process.stdout.write(`${line}\n`);
  process.exitCode = passed ? 0 : 1;
} finally {
  rmSync(reports, { recursive: true });
}
