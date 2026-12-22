import { z } from "zod";
import type { Clock } from "../json/lockHeld.ts";

/** A value that changes, and tells its listeners when it does (Evolu's stores). */
export interface Watched<T> {
  readonly get: () => T;
  readonly subscribe: (listener: () => void) => () => void;
}

/**
 * A clock that can also run something once a time has passed, unless it's cancelled first (slice-033, C24): Node's, or a
 * test's stepped by hand, so what a wait does never depends on the machine's load.
 */
export interface AlarmClock extends Clock {
  /** Runs `run` once `ms` has passed; gives back its cancel. */
  readonly later: (run: () => void, ms: number) => () => void;
}

/** A wait's time, and the clock it's timed by. */
export interface TimedWait {
  readonly waitMs: number;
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
  readonly relay: string;
  readonly waitMs: number;

  constructor(relay: string, waitMs: number) {
    super(`the relay at ${relay} didn't answer within ${String(waitMs)} ms`);
    this.relay = relay;
    this.waitMs = waitMs;
  }
}

/** What a batch's mutations are told: only the last settles the batch, which Evolu stores at once. */
export interface Settles {
  readonly onSuccess?: () => void;
  readonly onError?: (error: unknown) => void;
}

/** Evolu's error as words: its type and, when it has one, its cause's message, not its stack. */
const evoluErrorSchema = z.looseObject({
  type: z.string(),
  error: z.looseObject({ message: z.string() }).optional(),
});

/** Why Evolu didn't store them: `UnknownError: attempt to write a readonly database`, say. */
export const evoluWhy = (error: unknown): string => {
  const read = evoluErrorSchema.safeParse(error);
  if (!read.success) {
    return JSON.stringify(error);
  }
  return read.data.error === undefined
    ? read.data.type
    : `${read.data.type}: ${read.data.error.message}`;
};

/** The options for mutation `index` of `count`: the last resolves or rejects the batch's promise. */
export const settlesBatch = (
  index: number,
  count: number,
  resolve: () => void,
  reject: (error: Error) => void,
): Settles =>
  index < count - 1
    ? {}
    : {
        onSuccess: resolve,
        onError: (error) => {
          reject(new Error(`Evolu didn't store the facts: ${evoluWhy(error)}`));
        },
      };
