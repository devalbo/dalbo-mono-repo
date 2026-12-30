import {
  holdLock,
  type Locked,
  lockedOver,
  type LockHold,
  type LockPort,
  type LockTiming,
  type LockWait,
  STORE_FILES,
  type StoreFolder,
} from "dalbo-facts";
import type { PagesCameTo } from "dalbo-store-interface";
import type { LeftFile } from "#src/pages/leftToPage.ts";
import { type HoldingPages, PagesAfterStoreError } from "#src/pages/pagesAfter.ts";
import type { RenderPorts } from "#src/pages/pagesWritten.ts";

/** The JSON store's two locks, and what's done once the store's has been let go (slice-033c, Design 13a). */

/** What they're had by. */
interface LocksGiven {
  readonly lock: LockPort;
  readonly pagesLock: LockPort;
  readonly timing: LockTiming;
  readonly lockWait: LockWait;
  readonly folder: StoreFolder;
  /** The store's, had already by whoever opened it. */
  readonly held: LockHold | null;
}

/** The store's lock, the pages' that comes before it, and whether the store's is in this one's hand. */
export interface BothLocks extends Locked {
  readonly holdingPages: HoldingPages;
  readonly inHand: () => boolean;
}

/** The pages' lock asked for with the store's in hand is thrown, by the lock itself: types can't hold it (cl-rp1/703#6). */
export const bothLocks = ({ held, ...given }: LocksGiven): BothLocks => {
  const { lock, pagesLock, timing, folder, lockWait } = given;
  const had = new Set<Awaited<ReturnType<LockPort["tryTake"]>>>();
  const inHand = () => held !== null || had.size > 0;
  const known: LockPort = {
    of: lock.of,
    tryTake: async (at) => {
      const release = await lock.tryTake(at);
      if (release === null) return null;
      had.add(release);
      return () => {
        had.delete(release);
        return release();
      };
    },
  };
  return {
    ...lockedOver({ ...given, held, lock: known }),
    inHand,
    holdingPages: (body) =>
      inHand()
        ? Promise.reject(new PagesAfterStoreError())
        : holdLock({ lock: pagesLock, timing, folder, lockWait }, () =>
            body({ of: STORE_FILES.pagesLock }),
          ),
  };
};

/** What's left till the store's let go, and what writes its pages then. */
interface LettingGo extends Pick<BothLocks, "inHand"> {
  readonly left: Set<LeftFile>;
  readonly said: RenderPorts["said"];
  readonly writes: (own: ReadonlySet<LeftFile>, said: RenderPorts["said"]) => Promise<PagesCameTo>;
}

/** Runs `body`, and once it has let the store go, has the pages of what it wrote written: under a hold that's still had, that's whoever let's go last. */
export type ThenPages = <R>(body: () => Promise<R>) => Promise<R>;

const nothingSaid: RenderPorts["said"] = () => {
  // refused already, and in its own words: what became of its pages isn't what it's told of
};

export const thenPages = ({ inHand, left, said, writes }: LettingGo): ThenPages => {
  const letGo = async (saying: RenderPorts["said"]): Promise<void> => {
    if (inHand() || left.size === 0) return;
    const own = new Set(left);
    left.clear();
    await writes(own, saying);
  };
  return async (body) => {
    try {
      const answer = await body();
      await letGo(said);
      return answer;
    } catch (error) {
      await letGo(nothingSaid);
      throw error;
    }
  };
};
