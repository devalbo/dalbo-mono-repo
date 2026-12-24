import { spawn } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { configFileSchema, kindOfConfig } from "../src/daily/kinds.ts";
import {
  type Listed,
  listedReportSchema,
  listingFaults,
  listingLines,
} from "../src/daily/testsListed.ts";
import { ONLY_LISTS } from "../src/pool/withWorkers.ts";

/**
 * `pnpm tests:list` (slice-031e): every test of every kind, by a run of each package's config that skips every body.
 * Not `vitest list`, which has an Outline once and not a row each, and none of a contract suite's.
 */

/** This repo, or the one given: its own test lists a small one. */
const ROOT = process.argv[2] ?? join(import.meta.dirname, "..", "..", "..");
const NOTHING_HAS = "a name no test has";
/** Each Vitest takes every core for a moment, so no more. */
const AT_ONCE = 2;

const configs = globSync("packages/*/vitest*.config.ts", { cwd: ROOT }).toSorted();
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
  for (const line of faults.length > 0 ? faults : listingLines(all, ROOT))
    process.stdout.write(`${line}\n`);
  process.exitCode = faults.length > 0 ? 1 : 0;
} finally {
  rmSync(reports, { recursive: true });
}
