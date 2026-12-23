import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { settingIn } from "./judging/setting.ts";
import { gateOf } from "./running/gate.ts";

/**
 * `pnpm stress` (slice-031e): the stress cases, whatever's typed after it given to Vitest. It says the run is a daily's,
 * or every case would be left out; which commit it's at, for the rows, asked of git here, as no test asks it; and how many
 * dalbos at once, with the gate that holds the cases to it. As many files go at a time as could have a dalbo each.
 */

const SETTING = join(import.meta.dirname, "stress.json");
const atOnce = settingIn(
  existsSync(SETTING) ? readFileSync(SETTING, "utf8") : null,
  process.env["DALBO_STRESS_AT_ONCE"],
);
const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const gate = await gateOf(atOnce);
const vitest = spawn(
  "vitest",
  [
    "run",
    "--config",
    "vitest.stress.config.ts",
    `--maxWorkers=${atOnce}`,
    ...process.argv.slice(2),
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      DALBO_TEST_RUN: "daily",
      DALBO_STRESS_COMMIT: commit,
      DALBO_STRESS_AT_ONCE: String(atOnce),
      DALBO_STRESS_GATE: String(gate.port),
    },
  },
);
await once(vitest, "close");
await gate.close();
// Null where a signal ended it.
process.exitCode = vitest.exitCode ?? 1;
