import { shownWords } from "dalbo-brands";
import { CHECK_LIST, devCheckTypeSchema } from "#src/daily/checkList.contract.ts";
import { checksOf } from "#src/daily/checksOf.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import {
  type CheckStage,
  STAGE_OF,
  type StageEnd,
  type StagesOf,
  type StagesSaid,
} from "./stages.contract.ts";

/** A check's two stages (slice-047b): which checks each has, and what's said of how each ended. */

export const stagesOf: StagesOf = (command) => {
  const run = new Set(checksOf(checkCommandSchema.parse(command)));
  const having = (stage: CheckStage) =>
    CHECK_LIST.filter(({ underReview }) => STAGE_OF[underReview] === stage)
      .map(({ name }) => devCheckTypeSchema.parse(name))
      .filter((check) => run.has(check));
  return { static: having("static"), tests: having("tests") };
};

const UNREAD =
  "didn't pass, and moon's report names no check that failed: it was stopped, ended early, or had no check to run";

/** One stage's, after its name. One with no check named isn't said to have failed one. */
const endSaid = (end: StageEnd, ended: Parameters<StagesSaid>[1]) => {
  if (end.is === "passed") return "passed";
  if (end.is === "failed-unread") return UNREAD;
  if (end.is === "not-run")
    return `not run, since ${end.since} ${ended[end.since].is === "failed" ? "failed" : "didn't pass"}`;
  const stopped = end.theRest === "stopped" ? "; stopped there, so more may fail" : "";
  return `failed: ${end.tasks.join(", ")}${stopped}`;
};

export const stagesSaid: StagesSaid = (command, ended) => [
  shownWords(`${command}: static: ${endSaid(ended.static, ended)}`),
  shownWords(`${command}: tests: ${endSaid(ended.tests, ended)}`),
];
