import {
  factId,
  type DurationMs,
  durationMsSchema,
  rowIdSchema,
  type HeldLock,
  type MeasureValue,
  measureValueSchema,
  heldLockSchema,
} from "dalbo-facts";
import {
  type BothLockTimes,
  type GatheredLockTimes,
  LOCK_MEASURES,
  type LockMeasure,
  lockMeasureSchema,
  type MeasuredRows,
} from "./lockTimings.contract.ts";

/** What one lock has come to since it was last asked: null where it was never told. */
interface Come {
  waited: DurationMs | null;
  longestHold: DurationMs | null;
  refused: MeasureValue | null;
}

const none = (): Come => ({ waited: null, longestHold: null, refused: null });

/** One lock's numbers as measures, those it was told alone: a lock never met gives none. */
const measuresOf = (lock: HeldLock, come: Come): readonly LockMeasure[] => {
  const names = LOCK_MEASURES[lock];
  return [
    { measureName: names.waited, measuredValue: come.waited, measureUnit: "ms" },
    { measureName: names.longestHold, measuredValue: come.longestHold, measureUnit: "ms" },
    { measureName: names.refused, measuredValue: come.refused, measureUnit: "count" },
  ]
    .filter(({ measuredValue }) => measuredValue !== null)
    .map((measure) => lockMeasureSchema.parse(measure));
};

/**
 * A run's waits and holds, gathered (slice-033a): waits added up, holds by the longest, refusals
 * counted. `take` empties it, since `dalbo cmd` runs several commands in one process.
 */
export const gatheredLockTimes: GatheredLockTimes = () => {
  let come: Record<HeldLock, Come> = { folder: none(), sqlite: none(), pages: none() };
  return {
    times: {
      waited: (lock, ms) => {
        come[lock].waited = durationMsSchema.parse((come[lock].waited ?? 0) + ms);
      },
      held: (lock, ms) => {
        come[lock].longestHold = durationMsSchema.parse(Math.max(come[lock].longestHold ?? 0, ms));
      },
      refused: (lock) => {
        come[lock].refused = measureValueSchema.parse((come[lock].refused ?? 0) + 1);
      },
    },
    take: () => {
      const taken = come;
      come = { folder: none(), sqlite: none(), pages: none() };
      return heldLockSchema.options.flatMap((lock) => measuresOf(lock, taken[lock]));
    },
  };
};

/** Two told as one: the run's, and `DALBO_TIMINGS`'. */
export const bothLockTimes: BothLockTimes = (one, other) => ({
  waited: (lock: HeldLock, ms: DurationMs) => {
    one.waited(lock, ms);
    other.waited(lock, ms);
  },
  held: (lock: HeldLock, ms: DurationMs) => {
    one.held(lock, ms);
    other.held(lock, ms);
  },
  refused: (lock: HeldLock) => {
    one.refused(lock);
    other.refused(lock);
  },
});

export const measuredRows: MeasuredRows = async (run, author, measures) => {
  const aboutId = rowIdSchema.parse(await factId(run, author));
  return measures.map((measure) => ({
    type: "measured",
    repoId: run.repoId,
    atTime: run.atTime,
    aboutKind: "commandRan",
    aboutId,
    ...measure,
    measuredBy: "dalbo",
    fromSlikId: null,
    fromSlikNamed: null,
  }));
};
