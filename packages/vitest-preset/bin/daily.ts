import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tellingIn, waitedNow } from "#bin/check/telling.ts";
import { DAILY_CHECKS } from "#src/daily/checksOf.ts";
import { type FileText, fileTextSchema } from "#src/quick/quick.contract.ts";
import { handedIn } from "#src/runs/handed.ts";
import { resultsIn } from "#src/runs/results.ts";
import { reviewingOnly } from "#src/runs/steps.ts";
import { stageTeller } from "#src/runs/told.ts";

/**
 * `pnpm daily` (slice-031e): every kind of test, from no cache, more tries than a check's. By `moon exec`, which can go on
 * past a kind that fails, where `moon run` stops at the first. Stress goes last and by itself: beside the other kinds its
 * tries would be slowed past their bounds by them, and its times be no use to compare.
 */

const { reviewing, toldIn } = handedIn(process.argv.slice(2));
const ALL = DAILY_CHECKS.filter(({ check }) => reviewingOnly([check], reviewing).length > 0);
const REPORT = join(".moon", "cache", "runReport.json");

type Checks = typeof DAILY_CHECKS;
const isStress = ({ kind }: Checks[number]) => String(kind) === "stress";
const kindsOf = (checks: Checks) => checks.map(({ kind }) => kind).join(", ");

/** moon's own report of the run that has just ended: null where it wrote none, as the last run's was taken away first. */
const reported = (): FileText | null => {
  try {
    return fileTextSchema.parse(readFileSync(REPORT, "utf8"));
  } catch {
    return null;
  }
};

const passes = (checks: Checks) => {
  process.stdout.write(`daily: ${kindsOf(checks)}\n`);
  rmSync(REPORT, { force: true });
  const targets = checks.map(({ check }) => `:${check}`);
  const { status } = spawnSync(
    "moon",
    ["exec", "--on-failure", "continue", "--force", "--summary", "normal", ...targets],
    { stdio: "inherit", env: { ...process.env, DALBO_TEST_RUN: "daily" } },
  );
  // Null where a signal ended it.
  return { checks, right: status === 0, report: reported() };
};

const teller = stageTeller(
  tellingIn(toldIn),
  "tests",
  ALL.map(({ check }) => check),
);
teller.began();
const passed = [
  ALL.filter((check) => !isStress(check)),
  ALL.filter((check) => isStress(check)),
].map((checks) => passes(checks));
for (const { checks, right } of passed)
  process.stdout.write(
    `daily: ${kindsOf(checks)}: ${right ? "passed" : "failed, by the summary above"}\n`,
  );
const right = passed.every((each) => each.right);
const waited = waitedNow();
teller.ended(
  right,
  passed.flatMap(({ report }) => resultsIn(report, { stoppedAt: null, waited })),
);
process.exitCode = right ? 0 : 1;
