import { appendFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { type FilePath, filePathSchema, type LockTimes } from "dalbo-facts";
import { timeIn } from "#src/recording/trouble/steps.ts";
import {
  type Moment,
  momentSchema,
  type StepDone,
  type Stretch,
} from "#src/recording/trouble/trouble.contract.ts";
import {
  commandTimesSchema,
  type CommandTimes,
  type StepKind,
  TIMES_FILE_NAMED_BY,
} from "#src/recording/usage/commandTimes.contract.ts";
import {
  type CommandSeen,
  commandTimesOf,
  type CoreSeen,
} from "#src/recording/usage/commandTimes.ts";

/**
 * Where this process's own time went, said as it ends to the test that started it (slice-031i, Design 1). What it did is told here as it's done, apart
 * from what a report's made from, which takes each step once.
 */

/** What isn't over as the process ends: a command that throws has some. */
type Going = Pick<CommandSeen, "waits" | "steps">;

/** What's told of this process, from its first line. */
interface Telling {
  readonly step: (its: StepDone) => void;
  readonly waited: (its: Stretch) => void;
  readonly waitedSync: (its: Stretch) => void;
  readonly going: (now: () => Going) => void;
  readonly seen: (whole: Stretch) => CommandSeen & Pick<CoreSeen, "syncMs">;
}

const PROGRAM: StepKind = "program";

const moment = (): Moment => momentSchema.parse(performance.now());

const tellingNow = (): Telling => {
  const steps: StepDone[] = [];
  const waits: Stretch[] = [];
  const sync: Stretch[] = [];
  const going: (() => Going)[] = [];
  return {
    step: (its) => {
      steps.push(its);
    },
    waited: (its) => {
      waits.push(its);
    },
    waitedSync: (its) => {
      sync.push(its);
    },
    going: (now) => {
      going.push(now);
    },
    seen: (whole) => {
      const left = going.map((now) => now());
      const programs = sync.map((its) => ({ kind: PROGRAM, ...its }));
      return {
        whole,
        waits: [...waits, ...left.flatMap((each) => each.waits)],
        steps: [...steps, ...programs, ...left.flatMap((each) => each.steps)],
        syncMs: momentSchema.parse(timeIn(whole, sync)),
      };
    },
  };
};

/** The one this process tells, where a test asked for it; none in a real run. */
const TOLD = new Set<Telling>();

/** A step done. */
export const stepTold = (its: StepDone): void => {
  for (const telling of TOLD) telling.step(its);
};

/** What's still going, asked as the process ends. */
export const goingTold = (now: () => Going): void => {
  for (const telling of TOLD) telling.going(now);
};

/** Each lock's waits, a lock given up too. SQLite waits with the thread stopped, so the loop can't say that there was nothing to do; it's a wait first, and so no program's time. */
export const WAITS_TOLD: LockTimes = {
  waited: ({ lock, waitedMs }) => {
    const to = moment();
    const its = { from: momentSchema.parse(to - waitedMs), to };
    for (const telling of TOLD) {
      telling.waited(its);
      if (lock === "sqlite") telling.waitedSync(its);
    }
  },
  held: () => {
    // a hold is no part of its own: what was done in it is
  },
  refused: () => {
    // its wait is told
  },
};

/** `program`, waited for the sync way, so the loop can't say that there was nothing to do. */
export const programSync = <R>(program: () => R): R => {
  const from = moment();
  try {
    return program();
  } finally {
    const to = moment();
    for (const telling of TOLD) telling.waitedSync({ from, to });
  }
};

/** One line, in one write; a file that can't be written changes nothing, nor do times that can't be worked out. */
const added = (file: FilePath, timesNow: () => CommandTimes): void => {
  try {
    appendFileSync(file, `${JSON.stringify(timesNow())}\n`);
  } catch {
    // the test that reads it says there's no line
  }
};

/** Called by each bin's first line: where `TEST_DALBO_TIMES_FILE` names a file, in a test's store alone, its times are added to it as the process ends. */
export const tellsItsTimes = (vars: Readonly<NodeJS.ProcessEnv>): void => {
  const { TEST_DALBO_STORE_DIR: store = "", [TIMES_FILE_NAMED_BY]: named = "" } = vars;
  if (store === "" || named === "") return;
  const file = filePathSchema.parse(named);
  const { pid, beganAt, endedAt } = commandTimesSchema.shape;
  const [began, from] = [beganAt.parse(Date.now()), moment()];
  const [loop, core] = [performance.eventLoopUtilization(), process.threadCpuUsage()];
  const telling = tellingNow();
  TOLD.add(telling);
  const timesNow = (): CommandTimes => {
    const { syncMs, ...seen } = telling.seen({ from, to: moment() });
    const now = Date.now();
    const itself = { pid: pid.parse(process.pid), beganAt: began, endedAt: endedAt.parse(now) };
    const { idle } = performance.eventLoopUtilization(loop);
    const had = process.threadCpuUsage(core);
    return commandTimesOf(itself, seen, {
      idleMs: momentSchema.parse(idle),
      hadCoreMs: momentSchema.parse((had.user + had.system) / 1000),
      syncMs,
    });
  };
  process.once("exit", () => {
    TOLD.delete(telling);
    added(file, timesNow);
  });
};
