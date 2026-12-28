import type { HolderNaming } from "dalbo-facts";
import { getCompileCacheDir } from "node:module";
import { compileCacheState } from "#src/adapters/node/compileCache/compileCache.ts";
import type { EnvValue, Timings } from "#src/adapters/ports.ts";
import { NO_TIMINGS, type Timing, timingOn, withCompileCache } from "./timings.ts";
import { type WatchedBy, watchedBy, type Watching } from "./watchedBy.ts";

/** dalbo's own timings on Node: always taken, since a report's made from them (slice-033d), and said when `DALBO_TIMINGS` asks. */
interface TimedOn extends Pick<Timing, "facts" | "processes" | "lockTimes"> {
  /** With whether Node's compile cache was on (slice-031c). */
  readonly said: Timings;
  readonly watched: (naming: HolderNaming, watching: Watching) => WatchedBy;
}

export const timedOn = (asked: EnvValue | null): TimedOn => {
  const timing = timingOn(() => performance.now());
  const { facts, processes, lockTimes } = timing;
  const said = asked === null ? NO_TIMINGS : timing.timings;
  return {
    facts,
    processes,
    lockTimes,
    said: withCompileCache(said, compileCacheState(getCompileCacheDir())),
    watched: (naming, watching) => watchedBy(timing, naming, watching),
  };
};
