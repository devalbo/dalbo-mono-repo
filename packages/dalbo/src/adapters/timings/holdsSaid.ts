import { type ShownWords, shownWords } from "dalbo-brands";
import type { Timings } from "#src/adapters/ports.ts";
import type { Computer, Hold, Step } from "#src/recording/trouble/trouble.contract.ts";

/** Each hold of a lock by itself, and the computer, under dalbo's own timings (slice-033d, Design 13): what a stress try over its gate is looked into by. */

/** What they're made from, as the command ends. */
export interface HoldsSeen {
  readonly holds: () => readonly Hold[];
  readonly computer: () => Pick<Computer, "load" | "cores">;
}

const stepSaid = ({ step, inside, times, ms, through }: Step): ShownWords => {
  const where = inside === null ? "" : ` in ${inside}`;
  const often = times > 1 ? ` ×${times}` : "";
  const rows = through === null ? "" : ` through ${through}`;
  return shownWords(`${step}${where}${often}${rows} ${ms}`);
};

const holdSaid = ({ lock, ms, waitedInsideMs, inNoStepMs, steps }: Hold): ShownWords => {
  const parts = [
    ...steps.map((step) => stepSaid(step)),
    `waiting for another lock ${waitedInsideMs}`,
    `in no step ${inNoStepMs}`,
  ];
  return shownWords(`  one hold of ${lock} ${ms}: ${parts.join(", ")}`);
};

export const withHolds = (timings: Timings, { holds, computer }: HoldsSeen): Timings => ({
  report: () => {
    const report = timings.report();
    if (report === null) return null;
    const { load, cores } = computer();
    const each = holds().map((hold) => holdSaid(hold));
    return shownWords([report, ...each, `  load ${load.toFixed(1)}, ${cores} cores`].join("\n"));
  },
});
