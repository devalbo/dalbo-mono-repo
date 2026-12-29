import type { Handed } from "#src/runs/handed.ts";
import { resultsIn } from "#src/runs/results.ts";
import type { CheckStage } from "#src/runs/stages.contract.ts";
import { stagesAmong } from "#src/runs/stages.ts";
import type { StepRun } from "#src/runs/steps.ts";
import { stageTeller, type Told, type Tells } from "#src/runs/told.ts";
import { reportKeptFor, tellingIn, waitedNow } from "#bin/check/telling.ts";
import type { ranOf } from "./ranOf.ts";

/**
 * What a quick run tells (slice-003a4), its beginning and its end too: only it knows whether there's anything to run. moon runs the static checks and
 * the tests of one together, so the first stage is told as it begins, and all the rest as they've ended.
 */

type Ran = Awaited<ReturnType<typeof ranOf>>;
interface QuickTelling {
  /** Whether any of its checks runs a test. */
  readonly hasTests: ReturnType<typeof Boolean>;
  readonly unchanged: (sameAs: Extract<Told, { readonly is: "nothing-changed" }>["sameAs"]) => void;
  readonly began: () => void;
  readonly ran: (ran: Ran) => void;
  readonly ended: (passed: ReturnType<typeof Boolean>) => void;
}

const hasEndedWell = ({ how }: Ran["byMoon"][number]) => how !== "failed" && how !== "not-started";

interface Stage extends ReturnType<typeof stageTeller> {
  readonly stage: CheckStage;
  readonly runs: StepRun["leavesOut"];
}
/** The stages that have a check to run, each with its own to tell. */
const stagesTold = (tells: Tells, stages: ReturnType<typeof stagesAmong>): readonly Stage[] => {
  const tellerOf = (stage: CheckStage) =>
    stages[stage].length === 0
      ? []
      : [{ runs: stages[stage], stage, ...stageTeller(tells, stage, stages[stage]) }];
  return [...tellerOf("static"), ...tellerOf("tests")];
};

const tellEnd = ({ runs, stage, ended }: Stage, { byMoon, byEdit, reports }: Ran): void => {
  const waited = waitedNow();
  const results = reports.flatMap((report) => resultsIn(report, { stoppedAt: null, waited }));
  const theirs = byMoon.filter(({ task }) => runs.some((check) => task.endsWith(`:${check}`)));
  const all = [...theirs, ...(stage === "tests" ? byEdit : [])];
  ended(
    all.every((task) => hasEndedWell(task)),
    results,
  );
};

export const quickTelling = (toldIn: Handed["toldIn"], run: StepRun): QuickTelling => {
  const tells = tellingIn(toldIn);
  const { runs, leavesOut, cache } = run;
  const stages = stagesAmong(runs);
  const [first, ...later] = stagesTold(tells, stages);
  return {
    hasTests: stages.tests.length > 0,
    unchanged: (sameAs) => {
      tells({ is: "nothing-changed", sameAs });
    },
    began: () => {
      tells({ is: "begins", runs, leavesOut, cache });
      first?.began();
    },
    ended: (passed) => {
      tells({ is: "ended", passed });
    },
    ran: (ran) => {
      const [last = null, afresh = null] = ran.reports.toReversed();
      reportKeptFor(toldIn, "quick", last);
      reportKeptFor(toldIn, "quick-afresh", afresh);
      if (first !== undefined) tellEnd(first, ran);
      for (const stage of later) {
        stage.began();
        tellEnd(stage, ran);
      }
    },
  };
};
