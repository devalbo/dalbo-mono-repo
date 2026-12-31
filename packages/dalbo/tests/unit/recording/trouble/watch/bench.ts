import type { ShownWords } from "dalbo-brands";
import {
  commandNameSchema,
  type DurationMs,
  durationMsSchema,
  type FilePath,
  filePathSchema,
  type HeldLock,
  timestampSchema,
} from "dalbo-facts";
import type { z } from "zod";
import type { Context } from "#src/adapters/ports.ts";
import {
  type StepDone,
  type Kept,
  longestSchema,
  type Moment,
  momentSchema,
  type Report,
  reportSchema,
} from "#src/recording/trouble/trouble.contract.ts";
import type { CameTo, Counters, TroublePorts } from "#src/recording/trouble/watch/troublePorts.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { IN_REPO, workspace } from "#tests/helpers/sliceCommands.ts";
import { reportWith, WORKED } from "#tests/unit/recording/trouble/reports.ts";

/** What a command is watched by, in a test's hands: a clock it moves, a timer it lets go off, and the reports in memory (slice-033d, Design 12). */

export type Ms = z.input<typeof durationMsSchema>;
export const ms = (raw: Ms): DurationMs => durationMsSchema.parse(raw);
export const SINCE = timestampSchema.parse("2026-12-28T04:00:00.000Z");

/** The time for people: `SINCE` as the clock begins, at 1000. */
const timeAt = (moment: Moment): Report["at"] => {
  const from = Date.parse(SINCE) - 1000;
  return timestampSchema.parse(new Date(from + moment).toISOString());
};

/** Each port that's given a thing to call, and what it was given that isn't stopped. */
interface Waiting {
  readonly timers: Map<() => void, DurationMs>;
  readonly drained: Set<() => void>;
  readonly crashed: Set<(error: Error) => Promise<void>>;
}

export interface Bench extends Waiting {
  readonly fake: Fake;
  readonly ctx: Context & { readonly trouble: TroublePorts };
  /** The clock moved on. */
  readonly pass: (by: Ms) => void;
  /** The processor time the process has had, more by so much. */
  readonly works: (by: Ms) => void;
  /** How often its counters have been read. */
  readonly read: readonly Counters[];
  /** A wait that's just ended, `by` long; refused, where it says so. */
  readonly waited: (lock: HeldLock, by: Ms, how?: "refused") => void;
  /** A lock had from now on, till `held`; and a step begun, and never ended. */
  readonly has: (lock: HeldLock) => void;
  readonly does: (step: ShownWords) => void;
  /** A hold that's just ended. */
  readonly held: (lock: HeldLock, by: Ms) => void;
  /** A lock's waited for from now on, till `waited`. */
  readonly waits: () => void;
  /** Every timer that's set goes off, once. */
  readonly timerGoes: () => void;
  readonly files: Map<FilePath, Report>;
  /** Each time a report was written over. */
  readonly over: readonly FilePath[];
  readonly last: readonly ShownWords[];
}

/** What a bench has in place of the usual: a command's limits, and what keeping a report comes to. */
interface Given {
  readonly limits?: z.input<typeof longestSchema>;
  readonly keeps?: Kept | "throws";
}

const TIGHT: Given["limits"] = {
  is: "ms",
  ownMs: 100,
  holdMs: 50,
  why: "a test's",
};

/** Among those waiting, till it's stopped. */
const until = <T>(all: Set<T>, each: T): (() => void) => {
  all.add(each);
  return () => {
    all.delete(each);
  };
};

/** What's begun by a clock and hasn't ended. */
const goingBench = (moment: () => Moment) => {
  const had = new Map<HeldLock, Moment>();
  const begun = new Map<ShownWords, Moment>();
  const going: TroublePorts["going"] = () => {
    const now = { to: moment(), ended: false };
    const nowhere: Pick<StepDone, "inside" | "kind" | "through"> = {
      inside: null,
      kind: "store",
      through: null,
    };
    return {
      holds: [...had].map(([lock, from]) => ({ lock, from, since: SINCE, ...now })),
      steps: [...begun].map(([step, from]) => ({ step, from, ...nowhere, ...now })),
    };
  };
  return {
    going,
    ends: (lock: HeldLock) => had.delete(lock),
    has: (lock: HeldLock) => {
      had.set(lock, moment());
    },
    does: (step: ShownWords) => {
      begun.set(step, moment());
    },
  };
};

/** The clock, and what's come of the locks by it. */
const lockBench = () => {
  const now: Moment[] = [momentSchema.parse(1000)];
  const waiting: Moment[] = [];
  const waits: CameTo["waits"][number][] = [];
  const holds: CameTo["holds"][number][] = [];
  const moment = () => now.at(-1) ?? momentSchema.parse(0);
  const { ends, ...begun } = goingBench(moment);
  const ended = (by: Ms) => ({ from: momentSchema.parse(moment() - by), to: moment() });
  return {
    moment,
    pass: (by: Ms) => {
      now.push(momentSchema.parse(moment() + by));
    },
    waits: () => {
      waiting.push(moment());
    },
    waited: (lock: HeldLock, by: Ms, how?: "refused") => {
      waiting.splice(0);
      const wait = { lock, waitedMs: ms(by), seen: [] };
      waits.push({ ...ended(by), wait, refused: how === "refused" });
    },
    ...begun,
    held: (lock: HeldLock, by: Ms) => {
      ends(lock);
      holds.push({ ...ended(by), lock, since: SINCE, ended: true });
    },
    waitingFrom: () => waiting.at(0) ?? null,
    since: () => ({ waits: waits.splice(0), holds: holds.splice(0), steps: [] }),
  };
};

/** What the process has had of the computer: 300 ms of processor time as a test begins, and what it `works` since. */
const countersBench = () => {
  const worked: DurationMs[] = [ms(300)];
  const read: Counters[] = [];
  const { mostMemoryMb, waitsForMemory } = WORKED;
  return {
    read,
    works: (by: Ms) => {
      worked.push(ms(by));
    },
    counters: () => {
      const processorMs = ms(worked.reduce((sum, each) => sum + each, 0));
      const now = { processorMs, mostMemoryMb, waitsForMemory };
      read.push(now);
      return now;
    },
  };
};

/** The reports in memory, by a file each. */
const reportsBench = (keeps: Given["keeps"]) => {
  const files = new Map<FilePath, Report>();
  const over: FilePath[] = [];
  const reportsIn: TroublePorts["reportsIn"] = (folder) => ({
    keep: (report) => {
      if (keeps === "throws") return Promise.reject(new Error("no such disk"));
      const file = filePathSchema.parse(`${folder}/${files.size + 1}.json`);
      if (keeps === undefined) files.set(file, reportSchema.parse(report));
      return Promise.resolve(keeps ?? { is: "kept", file });
    },
    again: (file, report) => {
      over.push(file);
      files.set(file, reportSchema.parse(report));
      return Promise.resolve();
    },
    all: () => Promise.resolve(files),
  });
  return { files, over, reportsIn };
};

/** A timer that goes off when it's told to, and the process's own end. */
const waitingBench = () => {
  const timers: Waiting["timers"] = new Map();
  const [drained, crashed]: [Waiting["drained"], Waiting["crashed"]] = [new Set(), new Set()];
  const ports: Pick<TroublePorts, "after" | "drained" | "crashed"> = {
    after: (by, run) => {
      timers.set(run, by);
      return () => {
        timers.delete(run);
      };
    },
    drained: (told) => until(drained, told),
    crashed: (told) => until(crashed, told),
  };
  const timerGoes = () => {
    const due = [...timers.keys()];
    timers.clear();
    for (const run of due) run();
  };
  return { ports, bench: { timers, drained, crashed, timerGoes } };
};

export const bench = ({ limits, keeps }: Given): Bench => {
  const fake = workspace({});
  const { reportsIn, ...reports } = reportsBench(keeps);
  const { moment, waitingFrom, going, since, ...locks } = lockBench();
  const waiting = waitingBench();
  const last: ShownWords[] = [];
  const { process, clanker, computer } = reportWith({});
  const { counters, ...had } = countersBench();
  const { load, cores } = computer;
  const trouble: TroublePorts = {
    ...waiting.ports,
    moment,
    waitingFrom,
    going,
    since,
    now: () => timeAt(moment()),
    me: { process, clanker },
    computer: () => ({ load, cores }),
    counters,
    reportsIn,
    limits: () => ({ longest: longestSchema.parse(limits ?? TIGHT), waitMs: ms(200) }),
    sayLast: (words) => {
      last.push(words);
    },
  };
  const ctx = { ...fake.ctx, trouble };
  return { ...locks, ...had, ...waiting.bench, ...reports, fake, ctx, last };
};

/** The one report a bench has kept; none where there are more. */
export const only = ({ files }: Bench): Report | undefined => {
  const [report, ...more] = files.values();
  return more.length === 0 ? report : undefined;
};

/** `label`, run in the repo. */
export const RUN = { cwd: IN_REPO, name: commandNameSchema.parse("label") };
export const named = (name: z.input<typeof commandNameSchema>): typeof RUN => ({
  cwd: IN_REPO,
  name: commandNameSchema.parse(name),
});
