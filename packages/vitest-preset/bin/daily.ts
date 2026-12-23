import { spawnSync } from "node:child_process";
import type { DevCheckType } from "../src/daily/devCheck.contract.ts";
import { DAILY_KINDS, DAILY_TASKS } from "../src/daily/kinds.ts";

/**
 * `pnpm daily` (slice-031e): every kind of test, from no cache, more tries than a check's. By `moon exec`, which can go on
 * past a kind that fails, where `moon run` stops at the first. Stress goes last and by itself: beside the other kinds its
 * tries would be slowed past their bounds by them, and its times be no use to compare.
 */

const { stress, ...beside } = DAILY_TASKS;
const kindsOf = (tasks: ReadonlySet<DevCheckType>): string =>
  DAILY_KINDS.filter((kind) => tasks.has(DAILY_TASKS[kind])).join(", ");

const passes = (tasks: readonly DevCheckType[]): boolean => {
  process.stdout.write(`daily: ${kindsOf(new Set(tasks))}\n`);
  const targets = tasks.map((task) => `:${task}`);
  const { status } = spawnSync(
    "moon",
    ["exec", "--on-failure", "continue", "--force", "--summary", "normal", ...targets],
    { stdio: "inherit", env: { ...process.env, DALBO_TEST_RUN: "daily" } },
  );
  // Null where a signal ended it.
  return status === 0;
};

const passed = [Object.values(beside), [stress]].map((tasks) => ({ tasks, right: passes(tasks) }));
for (const { tasks, right } of passed)
  process.stdout.write(
    `daily: ${kindsOf(new Set(tasks))}: ${right ? "passed" : "failed, by the summary above"}\n`,
  );
process.exitCode = passed.every(({ right }) => right) ? 0 : 1;
