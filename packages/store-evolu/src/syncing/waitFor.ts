import type { AlarmClock, DurationMs, RelayAddress } from "dalbo-facts";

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

/** How a wait ended: the value done, or `waitMs` passed first (slice-022a, A17). */
export type Waited = "done" | "timed out";

/**
 * Resolves once the value is done after a change, or once `waitMs` passes, whichever is first, saying
 * which. The value as it is now counts only by `isDoneNow`: a value left from before the wait began
 * may be stale.
 */
export const waitFor = <T>(
  watched: Watched<T>,
  isDone: (value: T) => boolean,
  { waitMs, clock }: TimedWait,
  isDoneNow: (value: T) => boolean = isDone,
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

/**
 * A relay reached but not answering in time, as a store opens to be read (slice-022a, A17; devalbo:
 * refused, never read without other authors' facts, "Refuse, with a code"). An unreachable relay
 * isn't this: a store then goes on, syncing the next time it opens.
 */
export class RelaySlow extends Error {
  readonly relay: RelayAddress;
  readonly waitMs: DurationMs;

  constructor(relay: RelayAddress, waitMs: DurationMs) {
    super(`the relay at ${relay} didn't answer within ${String(waitMs)} ms`);
    this.relay = relay;
    this.waitMs = waitMs;
  }
}
