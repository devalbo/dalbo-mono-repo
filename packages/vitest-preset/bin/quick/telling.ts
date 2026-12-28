import type { DevCheckType } from "#src/daily/checkList.contract.ts";
import { resultsIn } from "#src/runs/results.ts";
import type { CheckStage } from "#src/runs/stages.contract.ts";
import { stagesAmong } from "#src/runs/stages.ts";
import { stageTeller, type Tells } from "#src/runs/told.ts";
import { waitedNow } from "#bin/check/telling.ts";
import type { ranOf } from "./ranOf.ts";

/**
 * What a quick run tells (slice-003a4). moon runs the static checks and the tests of one together, so the first stage is told as it begins, and all
 * the rest as they've ended.
 */

type Ran = Awaited<ReturnType<typeof ranOf>>;
interface QuickTelling {
  /** Whether any of its checks runs a test. */
  readonly hasTests: ReturnType<typeof Boolean>;
  readonly began: () => void;
  readonly ended: (ran: Ran) => void;
}

const hasEndedWell = ({ how }: Ran["byMoon"][number]) => how !== "failed" && how !== "not-started";

export const quickTelling = (tells: Tells, checks: readonly DevCheckType[]): QuickTelling => {
  const { static: reads, tests } = stagesAmong(checks);
  const tellerOf = (stage: CheckStage, runs: typeof checks) =>
    runs.length === 0 ? [] : [{ runs, stage, ...stageTeller(tells, stage, runs) }];
  const [first, ...later] = [...tellerOf("static", reads), ...tellerOf("tests", tests)];
  const endedIn = ({ byMoon, byEdit, reports }: Ran) => {
    const waited = waitedNow();
    const results = reports.flatMap((report) => resultsIn(report, { stoppedAt: null, waited }));
    return ({ runs, stage, ended }: NonNullable<typeof first>) => {
      const theirs = byMoon.filter(({ task }) => runs.some((check) => task.endsWith(`:${check}`)));
      ended(
        [...theirs, ...(stage === "tests" ? byEdit : [])].every((task) => hasEndedWell(task)),
        results,
      );
    };
  };
  return {
    hasTests: tests.length > 0,
    began: () => {
      first?.began();
    },
    ended: (ran) => {
      const ends = endedIn(ran);
      if (first !== undefined) ends(first);
      for (const stage of later) {
        stage.began();
        ends(stage);
      }
    },
  };
};
