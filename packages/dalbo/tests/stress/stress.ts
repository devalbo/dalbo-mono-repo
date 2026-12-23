import { execFileSync, spawnSync } from "node:child_process";

/**
 * `pnpm stress` (slice-031e): the stress cases, whatever's typed after it given to Vitest. It says the run is a daily's,
 * or every case would be left out, and which commit it's at, for the rows: asked of git here, as no test asks it.
 */

const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const { status } = spawnSync(
  "vitest",
  ["run", "--config", "vitest.stress.config.ts", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: { ...process.env, DALBO_TEST_RUN: "daily", DALBO_STRESS_COMMIT: commit },
  },
);
// Null where a signal ended it.
process.exitCode = status ?? 1;
