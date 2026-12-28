import type { HowItEnded, HowTold } from "./dalboCheck.contract.ts";
import type { Exited, ToldRead } from "./followed.ts";
import { lessThanAPass, NOT_ALONE, SAID_IT_PASSED, UNREADABLE } from "./lessThanAPass.ts";
import { type ToldApart, toldApart } from "./toldApart.ts";

/** How a run of checks came out, by its program's exit and what it told (slice-003a4, Design 2). The exit is the answer: 0 with less than a pass has is a failure too, said as that. */

/** The stage it failed in: the first that ended so, or else the one it was in. Null where it was in none. */
const failedIn = ({ stagesBegun, stagesEnded }: ToldApart): HowTold => {
  const failed = stagesEnded.find((stage) => !stage.passed || stage.failed.length > 0);
  if (failed !== undefined) return { is: "failed", stage: failed.stage, failed: failed.failed };
  const ended = new Set(stagesEnded.map(({ stage }) => stage));
  const within = stagesBegun.find(({ stage }) => !ended.has(stage));
  return { is: "failed", stage: within?.stage ?? null, failed: [] };
};

const endedWell = (told: ToldApart): HowTold => {
  const why = lessThanAPass(told);
  if (why !== null) return { is: "disagrees", why };
  return { is: "passed", partial: told.begins.some(({ leavesOut }) => leavesOut.length > 0) };
};

export const howItEnded: HowItEnded = (exited, lines) => {
  const told = toldApart(lines);
  const [unchanged] = told.unchanged;
  if (unchanged !== undefined)
    return exited === 0 && lines.length === 1 ? unchanged : { is: "disagrees", why: NOT_ALONE };
  if (exited === 0) return endedWell(told);
  return told.ends.some(({ passed }) => passed)
    ? { is: "disagrees", why: SAID_IT_PASSED }
    : failedIn(told);
};

/** The same, over what was read: with a line dalbo can't read it's no pass, since that line may be the one that says so. */
export const howToldEnded = (exited: Exited, lines: readonly ToldRead[]): HowTold => {
  const read = lines.filter((line) => line !== null);
  const how = howItEnded(exited, read);
  const isWell = how.is === "passed" || how.is === "nothing-changed";
  return isWell && read.length < lines.length ? { is: "disagrees", why: UNREADABLE } : how;
};
