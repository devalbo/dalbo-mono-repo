import type { HolderNaming } from "dalbo-facts";
import { getCompileCacheDir } from "node:module";
import { compileCacheState } from "#src/adapters/node/compileCache/compileCache.ts";
import type { EnvValue, Timings } from "#src/adapters/ports.ts";
import { withHolds } from "./holdsSaid.ts";
import { NO_TIMINGS, type Timing, timingOn, withCompileCache } from "./timings.ts";
import { type WatchedBy, watchedBy, type Watching } from "./watchedBy.ts";

/** `DALBO_TIMINGS` as this gives each hold by itself too, and the load; as anything else, the timings alone. */
const WITH_HOLDS = "holds";

/** What it's watched by, and its timings, with whether Node's compile cache was on (slice-031c). */
interface WatchedAndSaid extends WatchedBy {
  readonly said: Timings;
}

/** dalbo's own timings on Node: always taken, since a report's made from them (slice-033d), and said when `DALBO_TIMINGS` asks. */
interface TimedOn extends Pick<Timing, "facts" | "processes" | "lockTimes" | "part"> {
  readonly watched: (naming: HolderNaming, watching: Watching) => WatchedAndSaid;
}

export const timedOn = (asked: EnvValue | null): TimedOn => {
  const timing = timingOn(() => performance.now());
  const { facts, processes, lockTimes, part } = timing;
  const said = asked === null ? NO_TIMINGS : timing.timings;
  return {
    facts,
    processes,
    lockTimes,
    part,
    watched: (naming, watching) => {
      const watched = watchedBy(timing, naming, watching);
      const whole = asked === WITH_HOLDS ? withHolds(said, watched.seen) : said;
      return { ...watched, said: withCompileCache(whole, compileCacheState(getCompileCacheDir())) };
    },
  };
};
