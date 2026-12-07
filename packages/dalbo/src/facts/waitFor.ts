import { z } from "zod";

/** A value that changes, and tells its listeners when it does (Evolu's stores). */
export interface Watched<T> {
  readonly get: () => T;
  readonly subscribe: (listener: () => void) => () => void;
}

/**
 * Resolves once the value is done after a change, or once `waitMs` passes, whichever is first. The
 * value as it is now counts only by `isDoneNow`: a value left from before the wait began may be
 * stale.
 */
export const waitFor = <T>(
  watched: Watched<T>,
  isDone: (value: T) => boolean,
  waitMs: number,
  isDoneNow: (value: T) => boolean = isDone,
): Promise<void> =>
  new Promise((resolve) => {
    const finished = new AbortController();
    finished.signal.addEventListener("abort", () => {
      clearTimeout(timer);
      unsubscribe();
      resolve();
    });
    const unsubscribe = watched.subscribe(() => {
      if (isDone(watched.get())) {
        finished.abort();
      }
    });
    const timer = setTimeout(() => {
      finished.abort();
    }, waitMs);
    if (isDoneNow(watched.get())) {
      finished.abort();
    }
  });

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
