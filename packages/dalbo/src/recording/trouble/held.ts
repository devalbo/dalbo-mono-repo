import type { DurationMs, HeldLock, Holder, LockTimes, WaitSeen } from "dalbo-facts";
import { type ClockMs, timeOf } from "#src/recording/row.ts";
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

/** A wait, who was seen to have the lock meanwhile, and whether it was given up. */
interface WaitOnce extends Stretch {
  readonly wait: WaitSeen;
  readonly refused: boolean;
}

/** A hold, and when it began for people, as its note says, by which a waiter's report is found. */
interface HeldOnce extends Stretch, Pick<HoldDone, "since" | "ended"> {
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
  /** Who has a lock looked at, as one that waits for it does. */
  readonly looked: () => void;
  /** Since when a lock has been waited for that isn't had yet, by the first look at who has it; null where none is. */
  readonly waitingFrom: () => Moment | null;
  /** Each lock had and not let go yet, up to now, by its note. */
  readonly going: () => LocksDone["holds"];
  /** What's come since this was last asked. */
  readonly take: () => LocksDone;
}

/** What the locks are told by: the steps' own clock, and the time for people. */
interface ToldBy {
  readonly moment: () => Moment;
  readonly now: () => ClockMs;
}

/** The last wait for `lock`, told just before, marked as given up. */
const givenUp = (waits: readonly WaitOnce[], lock: HeldLock): readonly WaitOnce[] => {
  const last = waits.findLastIndex(({ wait }) => wait.lock === lock);
  return waits.map((each, at) => (at === last ? { ...each, refused: true } : each));
};

/** A wait's first look at who has the lock. */
interface FirstLook {
  readonly looked: () => void;
  readonly from: () => Moment | null;
  readonly over: () => void;
  /** Given up with nobody seen: one look more is had at who has it, by `namedOnce`, and waits for nothing. */
  readonly oneMore: () => void;
}

/** When a lock that's waited for was first looked at, till the wait's over. */
const firstLook = (moment: ToldBy["moment"]): FirstLook => {
  const looks: Moment[] = [];
  const more = new Set<"look">();
  return {
    looked: () => {
      if (!more.delete("look") && looks.length === 0) looks.push(moment());
    },
    from: () => looks.at(0) ?? null,
    over: () => {
      looks.splice(0);
      more.clear();
    },
    oneMore: () => {
      more.add("look");
    },
  };
};

/** What's ended at `to`, `ms` long. */
const endedNow = (to: Moment, ms: DurationMs): Stretch => ({
  from: momentSchema.parse(to - ms),
  to,
});

/** A lock had: since when, for people and by the clock. */
type Had = Pick<HoldDone, "since" | "from">;

/** The locks had and not let go: `letGo` gives since when one was had, where that was told. */
const lockedNow = (moment: () => Moment) => {
  const had = new Map<HeldLock, Had>();
  const told: Pick<LocksTold, "had" | "going"> = {
    had: (lock, { since }) => {
      had.set(lock, { since, from: moment() });
    },
    going: () => {
      const to = moment();
      return [...had].map(([lock, each]) => ({ lock, ...each, to, ended: false }));
    },
  };
  const letGo = (lock: HeldLock): Had["since"] | null => {
    const since = had.get(lock)?.since ?? null;
    had.delete(lock);
    return since;
  };
  return { told, letGo };
};

export const locksTold = ({ moment, now }: ToldBy): LocksTold => {
  const waits: WaitOnce[] = [];
  const holds: HeldOnce[] = [];
  const { told, letGo } = lockedNow(moment);
  const waiting = firstLook(moment);
  const ended = (ms: DurationMs): Stretch => endedNow(moment(), ms);
  return {
    times: {
      waited: (wait) => {
        waiting.over();
        waits.push({ ...ended(wait.waitedMs), wait, refused: false });
      },
      held: (lock, ms) => {
        const since = letGo(lock) ?? timeOf(now() - ms);
        holds.push({ ...ended(ms), lock, ended: true, since });
      },
      refused: (lock) => {
        const last = waits.findLast(({ wait }) => wait.lock === lock);
        if (last?.wait.seen.length === 0) waiting.oneMore();
        waits.splice(0, waits.length, ...givenUp(waits, lock));
      },
    },
    ...told,
    looked: waiting.looked,
    waitingFrom: waiting.from,
    take: () => ({ waits: waits.splice(0), holds: holds.splice(0) }),
  };
};

const meets = (one: Stretch, other: Stretch): boolean => one.from < other.to && other.from < one.to;

/** What a command's time went on: each hold with its steps, and the steps in none. */
export interface WentOn {
  readonly holds: readonly Hold[];
  readonly outside: readonly Step[];
}

/** Each step put in every hold it was going in, and a hold's waits for any other lock, `waiting` the one that isn't over, taken from what it's blamed for. */
export const wentOn = (
  { waits, holds }: LocksDone,
  steps: readonly StepDone[],
  waiting: readonly Stretch[],
): WentOn => ({
  holds: holds.map((hold) => {
    const others = waits.filter(({ wait }) => wait.lock !== hold.lock);
    const its = steps.filter((step) => meets(hold, step));
    return holdOf({ ...hold, waitedInsideMs: timeIn(hold, [...others, ...waiting]) }, its);
  }),
  outside: stepsOf(steps.filter((step) => !holds.some((hold) => meets(hold, step)))),
});
