import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { DevCheckType } from "#src/daily/checkList.contract.ts";
import type { CheckEnded } from "./results.ts";
import type { CheckStage } from "./stages.contract.ts";
import type { StepRun } from "./steps.ts";

/** What a run of the checks tells whoever started it, a JSON line each, in the file it was given (slice-003a4, Design 2): dalbo's contract has the words. */

/** A commit, whole. */
export const sameAsSchema = defaultBranded(
  "SameAsCommit",
  z.string().regex(/^[0-9a-f]{40}$/u),
).schema();

type Checks = readonly DevCheckType[];
export type Told =
  /** Alone: every file is as it is in that commit, so there's nothing to run. */
  | { readonly is: "nothing-changed"; readonly sameAs: Inferred<typeof sameAsSchema> }
  | ({ readonly is: "begins" } & Pick<StepRun, "runs" | "leavesOut" | "cache">)
  | { readonly is: "stage-began"; readonly stage: CheckStage; readonly runs: Checks }
  | { readonly is: "check-ended"; readonly result: CheckEnded }
  | {
      readonly is: "stage-ended";
      readonly stage: CheckStage;
      readonly passed: ReturnType<typeof Boolean>;
      readonly failed: Checks;
    }
  | { readonly is: "ended"; readonly passed: ReturnType<typeof Boolean> };
export type Tells = (line: Told) => void;

/** A stage's own: that it began, and then how it and each of its checks ended. */
interface StageTeller {
  readonly began: () => void;
  readonly ended: (passed: ReturnType<typeof Boolean>, results: readonly CheckEnded[]) => void;
}

/** `runs` are the stage's checks: what moon ran beside them, for one of them to use, isn't told. */
export const stageTeller = (tells: Tells, stage: CheckStage, runs: Checks): StageTeller => ({
  began: () => {
    tells({ is: "stage-began", stage, runs });
  },
  ended: (passed, results) => {
    const theirs = results.filter(({ check }) => runs.includes(check));
    for (const result of theirs) tells({ is: "check-ended", result });
    const failed = new Set(theirs.filter(({ how }) => how === "failed").map(({ check }) => check));
    tells({ is: "stage-ended", stage, passed, failed: [...failed] });
  },
});
