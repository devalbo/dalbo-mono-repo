import type { HolderNaming, LockTimes } from "dalbo-facts";
import { type LocksTold, locksTold } from "#src/recording/trouble/held.ts";
import type { Moment, Stretch } from "#src/recording/trouble/trouble.contract.ts";
import { bothLockTimes } from "#src/recording/usage/lockTimes.ts";
import { goingTold, WAITS_TOLD } from "./ownTimes.ts";
import type { Timing } from "./timings.ts";

/** A command's locks as they're waited for and had, told to its trouble report and to its own times (slices 033d and 031i). */

type ClockGiven = () => Moment;

/** The locks' notes, which tell `locks` too, as one's had and as who has one is looked at. */
const namingTold = (naming: HolderNaming, locks: LocksTold): HolderNaming => ({
  ...naming,
  notesIn: (folder) => {
    const notes = naming.notesIn(folder);
    return {
      ...notes,
      had: (lock, holder) => {
        locks.had(lock, holder);
        return notes.had(lock, holder);
      },
      who: (lock) => {
        locks.looked();
        return notes.who(lock);
      },
    };
  },
});

/** The wait for a lock that isn't over, up to now: none where none is. */
const waitingNow = (
  { waitingFrom }: Pick<LocksTold, "waitingFrom">,
  moment: ClockGiven,
): readonly Stretch[] => {
  const from = waitingFrom();
  return from === null ? [] : [{ from, to: moment() }];
};

/** The locks, with what they're timed by, and the notes of who has one, each telling them. */
export interface LocksWatched {
  readonly locks: LocksTold;
  readonly times: LockTimes;
  readonly told: (naming: HolderNaming) => HolderNaming;
}

export const locksWatched = (
  moment: ClockGiven,
  stepsGoing: Timing["stepsGoing"],
): LocksWatched => {
  const locks = locksTold({ moment, now: () => Date.now() });
  goingTold(() => ({ waits: waitingNow(locks, moment), steps: stepsGoing() }));
  return {
    locks,
    times: bothLockTimes(locks.times, WAITS_TOLD),
    told: (naming) => namingTold(naming, locks),
  };
};
