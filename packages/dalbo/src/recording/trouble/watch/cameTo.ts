import type { DurationMs } from "dalbo-facts";
import { durationMsSchema } from "dalbo-facts";
import { wentOn } from "#src/recording/trouble/held.ts";
import { timeIn } from "#src/recording/trouble/steps.ts";
import type { Moment, Report, Stretch, Trouble } from "#src/recording/trouble/trouble.contract.ts";
import type { CameTo, Limits } from "./troublePorts.ts";
import { troublesIn } from "./troublesIn.ts";

/** What a run came to, for its report: where its time went, and what was wrong with it by that (slice-033d, Designs 3 and 4). */

/** Its own time in `whole`: less what it waited for locks, one it still waits for too. */
export const ownTime = (
  whole: Stretch,
  { waits }: Pick<CameTo, "waits">,
  waitingFrom: Moment | null,
): DurationMs => {
  const waiting = waitingFrom === null ? [] : [{ from: waitingFrom, to: whole.to }];
  const waited = timeIn(whole, [...waits, ...waiting]);
  return durationMsSchema.parse(Math.max(0, Math.floor(whole.to - whole.from) - waited));
};

/** What a report says of the run itself. */
export interface WentThrough extends Pick<Report, "tookMs" | "waits" | "holds" | "outside"> {
  readonly troubles: readonly Trouble[];
}

/** What it's held to, and since when it waits for a lock it hasn't got. */
interface HeldTo {
  readonly limits: Limits;
  readonly waitingFrom: Moment | null;
}

export const wentThrough = (
  whole: Stretch,
  done: CameTo,
  { limits, waitingFrom }: HeldTo,
): WentThrough => {
  const { holds, outside } = wentOn(done, done.steps);
  const ownMs = ownTime(whole, done, waitingFrom);
  return {
    tookMs: durationMsSchema.parse(Math.max(0, Math.floor(whole.to - whole.from))),
    waits: done.waits.map(({ wait }) => wait),
    holds: [...holds],
    outside: [...outside],
    troubles: troublesIn({ waits: done.waits, holds, ownMs }, limits),
  };
};
