import { appendFileSync, mkdirSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { type StressRow, stressRowSchema } from "#tests/stress/judging/daily.contract.ts";
import { countsOf, type Outcome } from "#tests/stress/judging/eachTry.ts";
import type { LongestLocks } from "#tests/stress/judging/rowsKept.ts";

/** A stress case's row, kept once its tries are made (slice-031e). */

/** From the package's folder, where Vitest runs. */
const ROWS = join(".check", "numbers", "stress-rows.jsonl");
/** The commit it's at: `stress.ts` says it, as it starts Vitest. */
const { DALBO_STRESS_COMMIT } = process.env;

/** `trying` timed, and the case's row kept, a failed one's too; `locks` is null for a case that reads no lock's times. */
export const rowKept = async (
  of: Pick<StressRow, "case" | "storeSet" | "dalbosAtOnce" | "seed">,
  trying: () => Promise<Outcome>,
  locks: (() => LongestLocks) | null,
): Promise<Outcome> => {
  const [loadBefore = 0] = loadavg();
  const atTime = new Date().toISOString();
  const began = performance.now();
  const outcome = await trying();
  const tookMs = Math.round(performance.now() - began);
  const [loadAfter = 0] = loadavg();
  const { longestWaitMs = null, longestHoldMs = null } = locks?.() ?? {};
  const row = stressRowSchema.parse({
    ...of,
    ...countsOf(outcome),
    atTime,
    atCommit: DALBO_STRESS_COMMIT,
    tries: outcome.tries,
    tookMs,
    loadBefore,
    loadAfter,
    longestWaitMs,
    longestHoldMs,
  });
  mkdirSync(join(ROWS, ".."), { recursive: true });
  appendFileSync(ROWS, `${JSON.stringify(row)}\n`);
  return outcome;
};
