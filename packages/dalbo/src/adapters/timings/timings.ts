import { shownWords } from "dalbo-brands";
import type { LockTimes, TimesPart } from "dalbo-facts";
import type { CompileCacheState } from "#src/adapters/node/compileCache/compileCache.contract.ts";
import type { FactsApart } from "#src/adapters/folderPorts.ts";
import type { Processes, Timings } from "#src/adapters/ports.ts";
import type { StepDone } from "#src/recording/trouble/trouble.contract.ts";
import { stepsInto } from "./steps.ts";
import { factsTimed } from "./stores.ts";
import { added, type Clock, label, summary, type Totals } from "./totals.ts";

/**
 * dalbo's own timings, when asked for (slice-002a1's plan, Design 1; devalbo, at 002a's validation:
 * "it's probably more important to measure performance of each DB instance/implementation rather
 * than total time"). The stores and the processes are wrapped where they come in, so each store's
 * open, writes and lists (SQLite and Evolu apart) and each git command are timed, and no command
 * changes; the summary is printed once the command is done.
 */

/** Timings that record nothing and report nothing: dalbo when they aren't asked for. */
export const NO_TIMINGS: Timings = { report: () => null };

/** `timings`, and last whether Node's compile cache was on (slice-031c). */
export const withCompileCache = (timings: Timings, state: CompileCacheState): Timings => ({
  report: () => {
    const report = timings.report();
    return report === null ? null : shownWords(`${report}\n  compile cache: ${state}`);
  },
});

/** The timings being taken, and what wraps the stores and processes to take them. */
export interface Timing {
  readonly timings: Timings;
  readonly facts: (facts: FactsApart) => FactsApart;
  readonly processes: (processes: Processes) => Processes;
  /** Each lock's waits and holds, a line for each; a refusal has none of its own (slice-033a). */
  readonly lockTimes: LockTimes;
  /** What a store does by itself, told by its part: a step as the rest are (slice-033d3, Design 1). */
  readonly part: TimesPart;
  /** Each step done since this was last asked, for a hold's time by its steps (slice-033d, Design 4). */
  readonly takeSteps: () => readonly StepDone[];
  /** Each step begun and not ended, up to now. */
  readonly stepsGoing: () => readonly StepDone[];
}

/** The locks' waits and holds, added to `totals` as they're told. */
const lockTimesInto = (totals: Totals): LockTimes => ({
  waited: ({ lock, waitedMs }) => {
    added(totals, label(`${lock} lock wait`), waitedMs);
  },
  held: (lock, ms) => {
    added(totals, label(`${lock} lock held`), ms);
  },
  refused: () => {
    // its wait is told; a refusal has no line of its own
  },
});

/**
 * Timings on `clock`, from now: the stores and processes wrapped to record into them. SQLite's held
 * write is timed as its write is, Evolu's write within it.
 */
export const timingOn = (clock: Clock): Timing => {
  const began = clock();
  const totals: Totals = new Map();
  const steps = stepsInto(clock, totals);
  const programs = steps.of("program");
  const stores = steps.of("store");
  return {
    timings: { report: () => summary(totals, clock() - began) },
    lockTimes: lockTimesInto(totals),
    takeSteps: () => steps.take(),
    stepsGoing: () => steps.going(),
    facts: (facts) => factsTimed(facts, stores),
    part: (part, body) => stores.time(part, body),
    processes: (processes) => ({
      ...processes,
      run: (tool, args, cwd, input, given) =>
        programs.time(`${tool} ${args[0] ?? ""}`.trim(), () =>
          processes.run(tool, args, cwd, input, given),
        ),
      runAsTyped: (tool, ...rest) => programs.time(tool, () => processes.run(tool, ...rest)),
    }),
  };
};
