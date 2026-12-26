import { globSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { configFileSchema, type KindName, kindOfConfig } from "#src/daily/kinds.ts";
import type { RepoRoot } from "#src/daily/testsKept/testsKept.contract.ts";
import { type Listed, listedReportSchema } from "#src/daily/testsListed.ts";
import { ONLY_LISTS } from "#src/pool/withWorkers.ts";
import { changedPathSchema } from "#src/quick/quick.contract.ts";
import { argumentsOf, ran } from "./ran.ts";

/**
 * Every test of the kinds given, or of every kind, by a run of each package's config that skips every body (slice-031e): for
 * `pnpm tests:list` and `pnpm tests:kept`. Not `vitest list`, which has an Outline once and not a row each, and none of a
 * contract suite's.
 */

const NOTHING_HAS = "a name no test has";
/** Each Vitest takes every core for a moment, so no more. */
const AT_ONCE = 2;

export const listTests = async (
  root: RepoRoot,
  kinds: readonly KindName[] | null,
): Promise<readonly Listed[]> => {
  const configs = globSync("packages/*/vitest*.config.ts", { cwd: root })
    .map((config) => configFileSchema.parse(config))
    .filter((config) => kinds?.includes(kindOfConfig(config)) ?? true)
    .toSorted();
  const reports = mkdtempSync(join(tmpdir(), "dalbo-tests-list-"));
  const listed = async (config: (typeof configs)[number]): Promise<Listed> => {
    // The report's own file, so the last real run's isn't written over.
    const report = join(reports, `${config.replaceAll("/", "-")}.json`);
    const args = argumentsOf(
      "run",
      "--config",
      join(root, config),
      "-t",
      NOTHING_HAS,
      "--coverage.enabled=false",
      "--reporter=json",
      `--outputFile.json=${report}`,
    );
    const at = changedPathSchema.parse(join(root, dirname(config)));
    const { stderr } = await ran(at, "vitest", args, {
      DALBO_TEST_RUN: "daily",
      [ONLY_LISTS]: "1",
    });
    try {
      return {
        kind: kindOfConfig(config),
        report: listedReportSchema.parse(JSON.parse(readFileSync(report, "utf8"))),
      };
    } catch (error) {
      throw new Error(`${config} listed no tests: ${stderr}`, { cause: error });
    }
  };
  try {
    const left = configs.values();
    const working = async (): Promise<readonly Listed[]> => {
      const done: Listed[] = [];
      for (const config of left) done.push(await listed(config));
      return done;
    };
    return (await Promise.all(Array.from({ length: AT_ONCE }, working))).flat();
  } finally {
    rmSync(reports, { recursive: true });
  }
};
