import { availableParallelism, loadavg } from "node:os";
import type { DurationMs, HolderNaming, LockTimes } from "dalbo-facts";
import { nodeReports } from "#src/adapters/node/kept/troubleReports.ts";
import { timeOf } from "#src/recording/row.ts";
import {
  computerSchema,
  workedSchema,
  LONG_WAIT_MS,
  type Longest,
  type Moment,
  momentSchema,
} from "#src/recording/trouble/trouble.contract.ts";
import { type HoldsKept, keptSince } from "#src/recording/trouble/watch/gathering.ts";
import type {
  ContextTrouble,
  Limits,
  TroublePorts,
} from "#src/recording/trouble/watch/troublePorts.ts";
import { locksWatched } from "./locksWatched.ts";
import { crashed, drained } from "./processEnds.ts";
import type { Timing } from "./timings.ts";

/** What each command is watched by, on Node (slice-033d, Design 12): the locks and the steps, the computer, a timer, and the process's own end. */

/** Whether it's a test's store, where nothing's watched but by a limit it gives, in place of every other. */
export interface Watching {
  readonly inTest: boolean;
  readonly limitMs: DurationMs | null;
}

/** The ports, and what tells the locks to them. */
export interface WatchedBy {
  readonly times: LockTimes;
  readonly naming: HolderNaming;
  readonly trouble: ContextTrouble;
  readonly seen: Pick<HoldsKept, "holds"> & Pick<TroublePorts, "computer">;
}

const limitsOf = (longest: Longest, ms: DurationMs | null): Limits => {
  if (ms === null) return { longest, waitMs: LONG_WAIT_MS };
  const held = { ...longest, holdMs: ms };
  return { longest: held.is === "none" ? held : { ...held, ownMs: ms }, waitMs: ms };
};

const loadSchema = computerSchema.pick({ load: true, cores: true });

const computer: TroublePorts["computer"] = () =>
  loadSchema.parse({ load: loadavg()[0], cores: availableParallelism() });

const countersSchema = workedSchema.pick({
  processorMs: true,
  mostMemoryMb: true,
  waitsForMemory: true,
});

/** Node gives processor time in microseconds, and memory in kilobytes. */
const counters: TroublePorts["counters"] = () => {
  const { userCPUTime, systemCPUTime, maxRSS, majorPageFault } = process.resourceUsage();
  return countersSchema.parse({
    processorMs: Math.round((userCPUTime + systemCPUTime) / 1000),
    mostMemoryMb: Math.round(maxRSS / 1024),
    waitsForMemory: majorPageFault,
  });
};

/** Never what keeps the process alive. */
const after: TroublePorts["after"] = (ms, run) => {
  const timer = setTimeout(run, ms).unref();
  return () => {
    clearTimeout(timer);
  };
};

const LAST_WORDS: Parameters<TroublePorts["sayLast"]>[0][] = [];
const saidAsItEnds = (): void => {
  for (const words of LAST_WORDS.splice(0)) process.stderr.write(`${words}\n`);
};

/** On stderr as the process ends, so after whatever it was that went wrong. One listener for them all: Node warns of an eleventh, and a `dalbo cmd` may have that many lines in trouble. */
const sayLast: TroublePorts["sayLast"] = (words) => {
  if (LAST_WORDS.length === 0) process.once("exit", saidAsItEnds);
  LAST_WORDS.push(words);
};

const moment = (): Moment => momentSchema.parse(performance.now());

/** What's the same for every command: the process's own, and the computer's. */
const OF_THE_PROCESS = {
  moment,
  now: () => timeOf(Date.now()),
  computer,
  counters,
  reportsIn: nodeReports,
  after,
  drained,
  crashed,
  sayLast,
};

export const watchedBy = (
  { takeSteps, stepsGoing }: Pick<Timing, "takeSteps" | "stepsGoing">,
  naming: HolderNaming,
  { inTest, limitMs }: Watching,
): WatchedBy => {
  const { locks, times, told } = locksWatched(moment, stepsGoing);
  const { process: pid, clanker } = naming.me();
  const { since, holds } = keptSince(() => ({ ...locks.take(), steps: takeSteps() }));
  const trouble: TroublePorts = {
    ...OF_THE_PROCESS,
    since,
    going: () => ({ holds: locks.going(), steps: stepsGoing() }),
    waitingFrom: locks.waitingFrom,
    me: { process: pid, clanker },
    limits: (longest) => limitsOf(longest, inTest ? limitMs : null),
  };
  return {
    times,
    naming: told(naming),
    trouble: { troubleReports: nodeReports, ...(inTest && limitMs === null ? {} : { trouble }) },
    seen: { holds, computer },
  };
};
