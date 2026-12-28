import type { DurationMs, HeldLock, Holder, LockTimes } from "dalbo-facts";
import { holdOf, stepsOf, timeIn } from "./steps.ts";
import {
  type Hold,
  type HoldDone,
  type Moment,
  momentSchema,
  type Step,
  type StepDone,
  type Stretch,
} from "./trouble.contract.ts";

/**
 * Each hold and each wait of a command by itself, as its locks tell them (slice-033d, Design 4). A lock tells how long it was as it ends, so when it began
 * is worked out from that, by the clock the steps are timed by.
 */

/** A wait or a hold of a lock, from when to when. */
interface OfLock extends Stretch {
  readonly lock: HeldLock;
}

/** A hold, and when it began for people, as its note says, by which a waiter's report is found. */
interface HeldOnce extends OfLock, Pick<HoldDone, "since"> {}

/** What a command's locks came to. */
export interface LocksDone {
  readonly waits: readonly OfLock[];
  readonly holds: readonly HeldOnce[];
}

/** What's told of a command's locks as it runs. */
export interface LocksTold {
  readonly times: LockTimes;
  /** A lock had, as its note's left: whose `since` the hold has. */
  readonly had: (lock: HeldLock, holder: Pick<Holder, "since">) => void;
  /** What's come since this was last asked. */
  readonly take: () => LocksDone;
}

/** What the locks are told by: the steps' own clock, and the time for people. */
interface ToldBy {
  readonly moment: () => Moment;
  readonly now: () => HoldDone["since"];
}

export const locksTold = ({ moment, now }: ToldBy): LocksTold => {
  const waits: OfLock[] = [];
  const holds: HeldOnce[] = [];
  const since = new Map<HeldLock, HoldDone["since"]>();
  /** What's just ended, `ms` long. */
  const ended = (lock: HeldLock, ms: DurationMs): OfLock => {
    const to = moment();
    return { lock, from: momentSchema.parse(to - ms), to };
  };
  return {
    times: {
      waited: (lock, ms) => {
        waits.push(ended(lock, ms));
      },
      held: (lock, ms) => {
        holds.push({ ...ended(lock, ms), since: since.get(lock) ?? now() });
        since.delete(lock);
      },
      refused: () => {
        // its wait is told, and the refusal says who had it
      },
    },
    had: (lock, holder) => {
      since.set(lock, holder.since);
    },
    take: () => ({ waits: waits.splice(0), holds: holds.splice(0) }),
  };
};

const meets = (one: Stretch, other: Stretch): boolean => one.from < other.to && other.from < one.to;

/** What a command's time went on: each hold with its steps, and the steps in none. */
export interface WentOn {
  readonly holds: readonly Hold[];
  readonly outside: readonly Step[];
}

/** Each step put in every hold it was going in, and a hold's waits for any other lock taken from what it's blamed for. */
export const wentOn = ({ waits, holds }: LocksDone, steps: readonly StepDone[]): WentOn => ({
  holds: holds.map((hold) => {
    const others = waits.filter(({ lock }) => lock !== hold.lock);
    const its = steps.filter((step) => meets(hold, step));
    return holdOf({ ...hold, waitedInsideMs: timeIn(hold, others) }, its);
  }),
  outside: stepsOf(steps.filter((step) => !holds.some((hold) => meets(hold, step)))),
});
