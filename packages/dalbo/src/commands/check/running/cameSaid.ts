import { type ShownWords, shownWords } from "dalbo-brands";
import { unchangedSaid } from "#src/commands/check/listing/howSaid.ts";
import type { RunCame } from "./checksRun.ts";

/** What dalbo says once the checks have run (slice-003a4, Designs 2, 4 and 6): nothing where they passed whole and it's recorded, as they've said the rest themselves. */

const PARTS: Readonly<Record<RunCame["not"][number]["part"], ShownWords>> = {
  start: shownWords("not recorded"),
  stages: shownWords("its stages aren't all recorded"),
  checks: shownWords("its checks' results aren't all recorded"),
  end: shownWords("its end isn't recorded"),
};

const howSaid = (how: RunCame["how"]): readonly ShownWords[] =>
  how?.is === "disagrees" ? [shownWords(`dalbo: not a pass: ${how.why}`)] : [];

const leftOutSaid = (leftOut: RunCame["leftOut"]): readonly ShownWords[] =>
  leftOut === null || leftOut.length === 0
    ? []
    : [shownWords(`dalbo: a part of the step, and no pass of it: left out ${leftOut.join(", ")}`)];

/** Of a run that had nothing to run, all there is to say of it; null for any other. */
export const answerSaid = ({ how, stoodOn }: RunCame): ShownWords | null =>
  how?.is === "nothing-changed" ? unchangedSaid(how.sameAs, stoodOn) : null;

export const cameSaid = ({ how, leftOut, not }: RunCame): readonly ShownWords[] => [
  ...howSaid(how),
  ...leftOutSaid(leftOut),
  ...not.map(({ part, why }) => shownWords(`dalbo: ${PARTS[part]}: ${why}`)),
];
