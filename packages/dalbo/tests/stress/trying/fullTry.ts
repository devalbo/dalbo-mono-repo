import {
  judgeHolds,
  judgePages,
  storesLocks,
  TIMED,
  untimed,
} from "#tests/stress/judging/holds.ts";
import type { Seed } from "#tests/stress/judging/daily.contract.ts";
import type { Tried } from "#tests/stress/judging/eachTry.ts";
import { type Kept, locksRead, type LongestLocks } from "#tests/stress/judging/rowsKept.ts";
import { atOnce } from "./atOnce.ts";
import { judged, type Sent } from "./judgedTry.ts";
import type { OneTry, Typed } from "./oneTry.ts";
import { txOf } from "#tests/stress/steps/sendsTried.ts";
import type { StressCase } from "#tests/stress/steps/stressWorld.ts";

/** One try of STRESS-06, whose store is as full as a repo's gets (slice-033c, Design 15). */

/** Who sent what the polls mark. */
export const EARLIER = "cl-a";
/** Every page there, looked at and none written. */
const CHECKED = ["pages", "render", "--check", "--author", EARLIER];
const pagesChecked = async (
  world: StressCase,
  one: OneTry,
): Promise<readonly Awaited<ReturnType<OneTry["run"]>>[]> => {
  if (!world.hasPages) return [];
  const checked = await one.run(CHECKED);
  return [checked];
};
/** The longest a lock was waited for and held, of the tries so far. */
export const longestOf = (locks: readonly LongestLocks[]): LongestLocks =>
  locks.at(-1) ?? { longestWaitMs: null, longestHoldMs: null };

interface Trying {
  readonly world: StressCase;
  readonly one: OneTry;
  readonly seed: Seed;
}
interface Asked {
  readonly pollers: Typed;
  readonly sends: readonly Sent[];
  readonly more: readonly Kept[];
  /** The longest of the tries before, and where this one's is kept. */
  readonly locks: readonly LongestLocks[];
  readonly keep: (longest: LongestLocks) => void;
}
export const fullTry = async (
  { world, one, seed }: Trying,
  { pollers, sends, more, locks, keep }: Asked,
): Promise<Tried> => {
  const ran = await atOnce(
    seed,
    [...pollers.map((by) => ["poll", by, "--author", by]), ...sends.map((sent) => txOf(sent))].map(
      (args) => async () => {
        const each = await one.run(args, TIMED);
        return [each];
      },
    ),
  );
  const timed = ran.map((each) => untimed(each));
  const each = timed.map(({ ran: plain }) => plain);
  const tried = await judged(world, one, each, { sends, more });
  const usage = await one.run(["usage", "--locks", "--author", EARLIER]);
  const read = locksRead(storesLocks(usage), longestOf(locks));
  keep(read.longest);
  const pages = await pagesChecked(world, one);
  return {
    // As each printed it, its timings too: only a try that failed prints them.
    ran: [...ran, usage, ...pages],
    faults: [
      ...tried.faults,
      ...read.faults,
      ...judgeHolds(timed),
      ...pages.flatMap((checked) => judgePages(checked)),
    ],
  };
};
