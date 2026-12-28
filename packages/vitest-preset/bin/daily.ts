import { spawnSync } from "node:child_process";
import { DAILY_CHECKS } from "#src/daily/checksOf.ts";

/**
 * `pnpm daily` (slice-031e): every kind of test, from no cache, more tries than a check's. By `moon exec`, which can go on
 * past a kind that fails, where `moon run` stops at the first. Stress goes last and by itself: beside the other kinds its
 * tries would be slowed past their bounds by them, and its times be no use to compare.
 */

type Checks = typeof DAILY_CHECKS;
const isStress = ({ kind }: Checks[number]) => String(kind) === "stress";
const kindsOf = (checks: Checks) => checks.map(({ kind }) => kind).join(", ");

const passes = (checks: Checks) => {
  process.stdout.write(`daily: ${kindsOf(checks)}\n`);
  const targets = checks.map(({ check }) => `:${check}`);
  const { status } = spawnSync(
    "moon",
    ["exec", "--on-failure", "continue", "--force", "--summary", "normal", ...targets],
    { stdio: "inherit", env: { ...process.env, DALBO_TEST_RUN: "daily" } },
  );
  // Null where a signal ended it.
  return status === 0;
};

const passed = [
  DAILY_CHECKS.filter((check) => !isStress(check)),
  DAILY_CHECKS.filter((check) => isStress(check)),
].map((checks) => ({ checks, right: passes(checks) }));
for (const { checks, right } of passed)
  process.stdout.write(
    `daily: ${kindsOf(checks)}: ${right ? "passed" : "failed, by the summary above"}\n`,
  );
process.exitCode = passed.every(({ right }) => right) ? 0 : 1;
