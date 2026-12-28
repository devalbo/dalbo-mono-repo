import type { DurationMs } from "#src/kinds/brands.ts";
import type { HeldLock, LockTimes } from "#src/basics/lockTiming.ts";

/** One thing a `LockTimes` was told. */
export interface LockTold {
  readonly what: "waited" | "held" | "refused";
  readonly lock: HeldLock;
  /** None for a refusal. */
  readonly ms: DurationMs | null;
}

/** Lock times, and what they were told, in order. */
export interface TakenLocks {
  readonly times: LockTimes;
  readonly told: readonly LockTold[];
}

/** A `LockTimes` that keeps what it's told, in order (slice-033a). */
export const takenLocks = (): TakenLocks => {
  const told: LockTold[] = [];
  return {
    times: {
      waited: ({ lock, waitedMs: ms }) => {
        told.push({ what: "waited", lock, ms });
      },
      held: (lock, ms) => {
        told.push({ what: "held", lock, ms });
      },
      refused: (lock) => {
        told.push({ what: "refused", lock, ms: null });
      },
    },
    told,
  };
};
