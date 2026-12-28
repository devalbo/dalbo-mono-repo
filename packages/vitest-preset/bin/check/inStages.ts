import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { resultsIn } from "#src/runs/results.ts";
import { stageTeller, type Tells } from "#src/runs/told.ts";
import { waitedNow } from "./telling.ts";
import { stageEndOf } from "#src/runs/stageEnd.ts";
import type { CheckStage, MoonStartOf, StageEnd } from "#src/runs/stages.contract.ts";
import { moonGroup } from "./moonGroup.ts";

/** A check's two stages run by moon, one after the other, each one's report kept as it ends (slice-047b). */

const REPORT = join(".moon", "cache", "runReport.json");
const NUMBERS = join(".check", "numbers");
const KEPT: Readonly<Record<CheckStage, typeof REPORT>> = {
  static: join(NUMBERS, "check-static.json"),
  tests: join(NUMBERS, "check-tests.json"),
};
const SINCE_STATIC: StageEnd = { is: "not-run", since: "static" };
type Start = Extract<ReturnType<MoonStartOf>, { readonly is: "start" }>;

/** When moon last wrote its report; undefined where it never has. */
const written = () => statSync(REPORT, { throwIfNoEntry: false })?.mtimeMs;

/** Each stage's end, told as it comes; what's kept of the last run's is taken away first. */
export const inStages = async (
  start: Start,
  tells: Tells,
): Promise<Readonly<Record<CheckStage, StageEnd>>> => {
  mkdirSync(NUMBERS, { recursive: true });
  // The last run's: a stage that isn't run would leave its own there as if it were this one's.
  rmSync(KEPT.static, { force: true });
  rmSync(KEPT.tests, { force: true });
  const moon = moonGroup(
    start.testRun === null ? process.env : { ...process.env, DALBO_TEST_RUN: start.testRun },
  );
  const passes = async (stage: CheckStage): Promise<boolean> => {
    const stopped = await moon.stoppedByNow();
    if (stopped) return false;
    const code = await moon.run(start.words[stage]);
    return code === 0 && !moon.stopped();
  };
  const ended = async (stage: CheckStage): Promise<StageEnd> => {
    if (start.runs[stage].length === 0) return { is: "not-asked" };
    const teller = stageTeller(tells, stage, start.runs[stage]);
    teller.began();
    const before = written();
    const right = await passes(stage);
    const wrote = written() !== before;
    if (wrote) copyFileSync(REPORT, KEPT[stage]);
    const report = wrote ? fileTextSchema.parse(readFileSync(KEPT[stage], "utf8")) : null;
    const end = stageEndOf({ right, report, stopsAtFirst: start.stopsAtFirst });
    teller.ended(
      end.is === "passed",
      resultsIn(report, { stoppedAt: moon.stoppedAt(), waited: waitedNow() }),
    );
    return end;
  };
  const first = await ended("static");
  if (first.is !== "passed" && first.is !== "not-asked")
    return { static: first, tests: SINCE_STATIC };
  return { static: first, tests: await ended("tests") };
};
