import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { gitAsked } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { fullStoreIn, settingIn } from "#tests/stress/judging/setting.ts";
import { gateOf } from "#tests/stress/running/gate.ts";

/**
 * `pnpm stress` (slice-031e): the stress cases, whatever's typed after it given to Vitest. It says the run is a daily's,
 * or every case would be left out; which commit it's at, for the rows, asked for here, as no test asks it; and how many
 * dalbos at once, with the gate that holds the cases to it. As many files go at a time as could have a dalbo each.
 */

const SETTING = join(import.meta.dirname, "stress.json");
const { DALBO_STRESS_AT_ONCE } = process.env;
const setting = existsSync(SETTING) ? fileTextSchema.parse(readFileSync(SETTING, "utf8")) : null;
const atOnce = settingIn(setting, DALBO_STRESS_AT_ONCE);
// STRESS-06's, which go after the others and through a gate of their own (slice-033c). With no file it has no setting, and is refused.
const fullAtOnce = setting === null ? null : fullStoreIn(setting).dalbosAtOnce;
const commit = await gitAsked(nodeProcesses).workingFolder.at(filePathSchema.parse(process.cwd()));
const gate = await gateOf(atOnce);
const fullGate = await gateOf(fullAtOnce ?? atOnce);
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
      ...(fullAtOnce === null ? {} : { DALBO_STRESS_FULL_AT_ONCE: String(fullAtOnce) }),
      DALBO_STRESS_FULL_GATE: String(fullGate.port),
    },
  },
);
await once(vitest, "close");
await gate.close();
await fullGate.close();
// Null where a signal ended it.
process.exitCode = vitest.exitCode ?? 1;
