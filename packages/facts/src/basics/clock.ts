import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";

const momentSchema = counted("ms since a clock began, parts of one too", z.number());
/** When it is by a clock that never goes back: for a difference, never a date. */
export type Moment = Inferred<typeof momentSchema>;
const pauseSchema = counted("ms to wait, before a timer rounds them", z.number());
/** How long a timer is set for. */
export type Pause = Inferred<typeof pauseSchema>;

/** The time, and a wait, from the context: Node's, or a test's stepped one. */
export interface Clock {
  readonly now: () => Moment;
  readonly sleep: (ms: Pause) => Promise<void>;
}

/**
 * A clock that can also run something once a time has passed, unless it's cancelled first (slice-033, C24): Node's, or a
 * test's stepped by hand, so what a wait does never depends on the machine's load.
 */
export interface AlarmClock extends Clock {
  /** Runs `run` once `ms` has passed; gives back its cancel. */
  readonly later: (run: () => void, ms: Pause) => () => void;
}

/** The time and a wait as they are, by what browsers have too. */
export const realClock: AlarmClock = {
  now: () => performance.now(),
  sleep: (ms) =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    }),
  later: (run, ms) => {
    const timer = setTimeout(run, ms);
    return () => {
      clearTimeout(timer);
    };
  },
};
