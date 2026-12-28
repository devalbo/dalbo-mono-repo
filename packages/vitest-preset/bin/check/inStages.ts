import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { resultsIn } from "#src/runs/results.ts";
import type { ToldFile } from "#src/runs/handed.ts";
import { stageTeller } from "#src/runs/told.ts";
import { reportKeptFor, tellingIn, waitedNow } from "./telling.ts";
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

/** The last run's, taken away: a stage that isn't run would leave its own there as if it were this one's. */
const clearKept = () => {
  mkdirSync(NUMBERS, { recursive: true });
  rmSync(KEPT.static, { force: true });
  rmSync(KEPT.tests, { force: true });
};

type Moon = ReturnType<typeof moonGroup>;
const passes = async (moon: Moon, words: Start["words"][CheckStage]): Promise<boolean> => {
  const stopped = await moon.stoppedByNow();
  if (stopped) return false;
  const code = await moon.run(words);
  return code === 0 && !moon.stopped();
};

/** moon's report of the stage just run, kept as the stage's own. */
const reportKept = (stage: CheckStage) => {
  copyFileSync(REPORT, KEPT[stage]);
  return fileTextSchema.parse(readFileSync(KEPT[stage], "utf8"));
};

interface StageTold {
  readonly stage: CheckStage;
  readonly toldIn: ToldFile | null;
}
const stageRun = async (
  moon: Moon,
  { runs, words, stopsAtFirst }: Start,
  { stage, toldIn }: StageTold,
): Promise<StageEnd> => {
  if (runs[stage].length === 0) return { is: "not-asked" };
  const teller = stageTeller(tellingIn(toldIn), stage, runs[stage]);
  teller.began();
  const before = written();
  const right = await passes(moon, words[stage]);
  const wrote = written() !== before;
  const report = wrote ? reportKept(stage) : null;
  reportKeptFor(toldIn, stage, report);
  const end = stageEndOf({ right, report, stopsAtFirst });
  const seen = { stoppedAt: moon.stoppedAt(), waited: waitedNow() };
  teller.ended(end.is === "passed", resultsIn(report, seen));
  return end;
};

/** Each stage's end, told as it comes. */
export const inStages = async (
  start: Start,
  toldIn: ToldFile | null,
): Promise<Readonly<Record<CheckStage, StageEnd>>> => {
  clearKept();
  const moon = moonGroup(
    start.testRun === null ? process.env : { ...process.env, DALBO_TEST_RUN: start.testRun },
  );
  const first = await stageRun(moon, start, { stage: "static", toldIn });
  if (first.is !== "passed" && first.is !== "not-asked")
    return { static: first, tests: SINCE_STATIC };
  const tests = await stageRun(moon, start, { stage: "tests", toldIn });
  return { static: first, tests };
};
