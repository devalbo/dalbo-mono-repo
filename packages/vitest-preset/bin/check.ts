import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { moonWordSchema } from "#src/daily/checkList.contract.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { moonStartOf } from "#src/runs/moonStart.ts";
import { stageEndOf } from "#src/runs/stageEnd.ts";
import type { CheckStage, MoonStartOf, StageEnd } from "#src/runs/stages.contract.ts";
import { stagesSaid } from "#src/runs/stages.ts";
import { moonGroup } from "./moonGroup.ts";

/**
 * `pnpm check` and `pnpm check:all`, as `check.ts check` and `check.ts check:all`, from the repo's root (slice-047a, Design 2): moon runs
 * what the list of the checks says, and what's typed after goes on to it.
 *
 * **In two stages** (slice-047b): all that reads the code, then, where that passed, all that runs it. Each goes on past a failure, but with
 * `--stop-at-first-failure`, and the last lines say how each ended. moon keeps only its last report, so each stage's is copied as it ends.
 */

const NOT_STARTED = 2;
const REPORT = join(".moon", "cache", "runReport.json");
const NUMBERS = join(".check", "numbers");
const KEPT: Readonly<Record<CheckStage, typeof REPORT>> = {
  static: join(NUMBERS, "check-static.json"),
  tests: join(NUMBERS, "check-tests.json"),
};
const typedSchema = z.tuple([checkCommandSchema.extract(["check", "check:all"])], moonWordSchema);
const SINCE_STATIC: StageEnd = { is: "not-run", since: "static" };
type Start = Extract<ReturnType<MoonStartOf>, { readonly is: "start" }>;

/** When moon last wrote its report; undefined where it never has. */
const written = () => statSync(REPORT, { throwIfNoEntry: false })?.mtimeMs;

const inStages = async (start: Start) => {
  const moon = moonGroup(
    start.testRun === null ? process.env : { ...process.env, DALBO_TEST_RUN: start.testRun },
  );
  const ended = async (stage: CheckStage): Promise<StageEnd> => {
    const before = written();
    const right =
      !(await moon.stoppedByNow()) && (await moon.run(start.words[stage])) === 0 && !moon.stopped();
    const wrote = written() !== before;
    if (wrote) copyFileSync(REPORT, KEPT[stage]);
    const report = wrote ? fileTextSchema.parse(readFileSync(KEPT[stage], "utf8")) : null;
    return stageEndOf({ right, report, stopsAtFirst: start.stopsAtFirst });
  };
  const first = await ended("static");
  return { static: first, tests: first.is === "passed" ? await ended("tests") : SINCE_STATIC };
};

const [command, ...typed] = typedSchema.parse(process.argv.slice(2));
const start = moonStartOf(command, typed);
if (start.is === "refused") {
  process.stderr.write(`${start.why}\n`);
  process.exitCode = NOT_STARTED;
} else {
  mkdirSync(NUMBERS, { recursive: true });
  // The last run's: a stage that isn't run would leave its own there as if it were this one's.
  rmSync(KEPT.static, { force: true });
  rmSync(KEPT.tests, { force: true });
  const ended = await inStages(start);
  for (const line of stagesSaid(command, ended)) process.stdout.write(`${line}\n`);
  process.exitCode = ended.tests.is === "passed" ? 0 : 1;
}
