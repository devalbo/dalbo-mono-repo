import type { AlarmClock, DurationMs } from "dalbo-facts";

/** A value that changes, and tells its listeners when it does (Evolu's stores). */
export interface Watched<T> {
  readonly get: () => T;
  readonly subscribe: (listener: () => void) => () => void;
}

/** A wait's time, and the clock it's timed by. */
export interface TimedWait {
  readonly waitMs: DurationMs;
  readonly clock: Pick<AlarmClock, "later">;
}

/** When a watched value is done. */
interface DoneWhen<T> {
  /** Asked at each change. */
  readonly isDone: (value: T) => boolean;
  /** Asked once, of the value as it is when the wait begins. */
  readonly isDoneNow: (value: T) => boolean;
}

/** How a wait ended: the value done, or `waitMs` passed first (slice-022a, A17). */
export type Waited = "done" | "timed out";

/**
 * Resolves once the value is done after a change, or once `waitMs` passes, whichever is first, saying
 * which. The value as it is now counts only by `isDoneNow`: a value left from before the wait began
 * may be stale.
 */
export const waitFor = <T>(
  watched: Watched<T>,
  { isDone, isDoneNow }: DoneWhen<T>,
  { waitMs, clock }: TimedWait,
): Promise<Waited> =>
  new Promise((resolve) => {
    // Ending unsubscribes and clears the timer, so a wait ends once.
    const end = (how: Waited): void => {
      cancel();
      unsubscribe();
      resolve(how);
    };
    const unsubscribe = watched.subscribe(() => {
      if (isDone(watched.get())) end("done");
    });
    const cancel = clock.later(() => {
      end("timed out");
    }, waitMs);
    if (isDoneNow(watched.get())) end("done");
  });
