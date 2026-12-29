import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { moonWordSchema } from "#src/daily/checkList.contract.ts";
import type { DAILY_CHECKS } from "#src/daily/checksOf.ts";
import { type FileText, fileTextSchema } from "#src/quick/quick.contract.ts";
import { moonGroup } from "./moonGroup.ts";

/** Some of the daily's checks run by moon, and how that went (slices 031e and 003a4). */

const REPORT = join(".moon", "cache", "runReport.json");

export type Checks = typeof DAILY_CHECKS;
export const kindsOf = (checks: Checks): ShownWords =>
  shownWords(checks.map(({ kind }) => kind).join(", "));

/** moon's own report of the run that has just ended: null where it wrote none, as the last run's was taken away first. */
const reported = (): FileText | null => {
  try {
    return fileTextSchema.parse(readFileSync(REPORT, "utf8"));
  } catch {
    return null;
  }
};

export const moon = moonGroup({ ...process.env, DALBO_TEST_RUN: "daily" });
const HOW = ["exec", "--on-failure", "continue", "--force", "--summary", "normal"];
type HowRun = "passed" | "failed, by the summary above" | "not run, since it was told to stop";
interface Ran {
  readonly checks: Checks;
  readonly how: HowRun;
  readonly report: ReturnType<typeof reported>;
}

/** Nothing for no checks, as where the other half is all that was asked for. */
export const ran = async (checks: Checks): Promise<readonly Ran[]> => {
  if (checks.length === 0) return [];
  const stopped = await moon.stoppedByNow();
  if (stopped) return [{ checks, how: "not run, since it was told to stop", report: null }];
  process.stdout.write(`daily: ${kindsOf(checks)}\n`);
  rmSync(REPORT, { force: true });
  const targets = checks.map(({ check }) => `:${check}`);
  const code = await moon.run([...HOW, ...targets].map((word) => moonWordSchema.parse(word)));
  const right = code === 0 && !moon.stopped();
  return [{ checks, how: right ? "passed" : "failed, by the summary above", report: reported() }];
};
