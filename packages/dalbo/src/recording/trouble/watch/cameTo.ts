import type { DurationMs } from "dalbo-facts";
import { durationMsSchema } from "dalbo-facts";
import { wentOn } from "#src/recording/trouble/held.ts";
import { inNoStep, timeIn } from "#src/recording/trouble/steps.ts";
import type {
  Moment,
  Report,
  Stretch,
  Trouble,
  Worked,
} from "#src/recording/trouble/trouble.contract.ts";
import type { CameTo, Counters, Limits } from "./troublePorts.ts";
import { troublesIn } from "./troublesIn.ts";
import { type WaitedFor, workedOf } from "./worked.ts";

/** What a run came to, for its report: where its time went, and what was wrong with it by that (slice-033d, Designs 3 and 4). */

/** The wait for a lock that isn't had yet, up to the end of `whole`; none where there's none. */
const waitingNow = (from: Moment | null, { to }: Stretch): readonly Stretch[] =>
  from === null ? [] : [{ from, to }];

/** Its own time in `whole`: less what it waited for locks, one it still waits for too. */
export const ownTime = (
  whole: Stretch,
  { waits }: Pick<CameTo, "waits">,
  waitingFrom: Moment | null,
): DurationMs => {
  const waited = timeIn(whole, [...waits, ...waitingNow(waitingFrom, whole)]);
  return durationMsSchema.parse(Math.max(0, Math.floor(whole.to - whole.from) - waited));
};

/** What a report says of the run itself. */
export interface WentThrough extends Pick<
  Report,
  "tookMs" | "waits" | "holds" | "outside" | "outsideInNoStepMs"
> {
  readonly worked: Worked;
  readonly troubles: readonly Trouble[];
}

/** What it's held to, since when it waits for a lock it hasn't got, and what it has had of the computer. */
interface HeldTo {
  readonly limits: Limits;
  readonly waitingFrom: Moment | null;
  readonly counters: Counters;
  /** What it came to with the commands run in it, which its counters have too. */
  readonly withThoseInIt: WaitedFor;
}

export const wentThrough = (
  whole: Stretch,
  done: CameTo,
  { limits, waitingFrom, counters, withThoseInIt }: HeldTo,
): WentThrough => {
  const waiting = waitingNow(waitingFrom, whole);
  const { holds, outside } = wentOn(done, done.steps, waiting);
  const ownMs = ownTime(whole, done, waitingFrom);
  return {
    tookMs: durationMsSchema.parse(Math.max(0, Math.floor(whole.to - whole.from))),
    waits: done.waits.map(({ wait }) => wait),
    holds: [...holds],
    outside: [...outside],
    outsideInNoStepMs: inNoStep(whole, [...done.holds, ...done.waits, ...waiting, ...done.steps]),
    worked: workedOf(
      whole,
      { waits: [...withThoseInIt.waits, ...waiting], steps: withThoseInIt.steps },
      counters,
    ),
    troubles: troublesIn({ waits: done.waits, holds, ownMs }, limits),
  };
};
