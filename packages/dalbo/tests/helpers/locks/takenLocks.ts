import type { DurationMs } from "../../../src/facts/kinds/brands.ts";
import type { HeldLock } from "../../../src/facts/storeHolding.contract.ts";
import type { LockTimes } from "../../../src/recording/usage/lockTimings.contract.ts";

/** One thing a `LockTimes` was told. */
export interface LockTold {
  readonly what: "waited" | "held" | "refused";
  readonly lock: HeldLock;
  /** None for a refusal. */
  readonly ms: DurationMs | null;
}

/** A `LockTimes` that keeps what it's told, in order (slice-033a). */
export const takenLocks = (): { readonly times: LockTimes; readonly told: readonly LockTold[] } => {
  const told: LockTold[] = [];
  return {
    times: {
      waited: (lock, ms) => {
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
