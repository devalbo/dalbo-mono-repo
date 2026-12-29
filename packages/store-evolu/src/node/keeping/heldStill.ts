import { type AlarmClock, durationMsSchema, type LockWaitMs, type Moment } from "dalbo-facts";

/** A thing that others may be changing, had as it was at one moment (slice-062b, Design 8). */

/** What a look finds, and whether two found the same. */
export interface Looks<T> {
  readonly look: () => Promise<T>;
  readonly isSame: (one: T, other: T) => boolean;
}

/** Until when it's tried, and by what clock. */
export interface Until {
  readonly clock: AlarmClock;
  readonly end: Moment;
}

/** The end of a wait that starts now. */
export const untilAfter = (clock: AlarmClock, waitMs: LockWaitMs): Until => ({
  clock,
  end: clock.now() + waitMs,
});

/** Long enough for one write of dalbo's to end, and short beside any wait for a lock. */
const BETWEEN_TRIES_MS = durationMsSchema.parse(10);

/**
 * What two looks, one after the other, both found: each part of it was so from the first look at it to the second, so all of it was at once in between.
 * It's looked at once at least; null where no two were the same till the time was up.
 */
export const heldStill = async <T>(
  { look, isSame }: Looks<T>,
  { clock, end }: Until,
): Promise<T | null> => {
  const first = await look();
  const second = await look();
  if (isSame(first, second)) return first;
  if (clock.now() >= end) return null;
  await clock.sleep(BETWEEN_TRIES_MS);
  return heldStill({ look, isSame }, { clock, end });
};
