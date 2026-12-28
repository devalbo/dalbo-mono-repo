import type { DurationMs, HeldLock, Holder, LockTimes, WaitSeen } from "dalbo-facts";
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

/** A wait, and who was seen to have the lock meanwhile. */
interface WaitOnce extends Stretch {
  readonly wait: WaitSeen;
}

/** A hold, and when it began for people, as its note says, by which a waiter's report is found. */
interface HeldOnce extends Stretch, Pick<HoldDone, "since"> {
  readonly lock: HeldLock;
}

/** What a command's locks came to. */
export interface LocksDone {
  readonly waits: readonly WaitOnce[];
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
  const waits: WaitOnce[] = [];
  const holds: HeldOnce[] = [];
  const since = new Map<HeldLock, HoldDone["since"]>();
  /** What's just ended, `ms` long. */
  const ended = (ms: DurationMs): Stretch => {
    const to = moment();
    return { from: momentSchema.parse(to - ms), to };
  };
  return {
    times: {
      waited: (wait) => {
        waits.push({ ...ended(wait.waitedMs), wait });
      },
      held: (lock, ms) => {
        holds.push({ ...ended(ms), lock, since: since.get(lock) ?? now() });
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
    const others = waits.filter(({ wait }) => wait.lock !== hold.lock);
    const its = steps.filter((step) => meets(hold, step));
    return holdOf({ ...hold, waitedInsideMs: timeIn(hold, others) }, its);
  }),
  outside: stepsOf(steps.filter((step) => !holds.some((hold) => meets(hold, step)))),
});
