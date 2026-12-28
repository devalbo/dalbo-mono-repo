import { randomUUID } from "node:crypto";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { MachineSettings, Workers } from "#src/machine.contract.ts";
import type { Living, SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import {
  checkRunIdSchema,
  type LivingId,
  momentSchema,
  type RecordChange,
  suiteIdSchema,
} from "#src/sharedRecord.contract.ts";
import { type LifeInMemory, lifeInMemory } from "./inMemory/life.ts";
import { type SecondsInMemory, secondsInMemory } from "./inMemory/seconds.ts";
import { type RecordInMemory, recordInMemory } from "./inMemory/record.ts";
import { runOf } from "./rows.ts";

/** A computer in memory, for the package's cases (slice-031h2): its record, who's there, and what's been said and ended. */
export interface MachineInMemory {
  readonly record: RecordInMemory;
  readonly life: LifeInMemory;
  readonly lines: () => readonly ShownWords[];
  readonly says: (line: ShownWords) => void;
  readonly ended: () => readonly LivingId[];
  /** SIGKILL, and its change with it. */
  readonly ends: (id: LivingId) => void;
  /** Whether somebody is stopped in the middle of a change: nobody else can make one till they've gone. */
  readonly busy: () => boolean;
  readonly stopsInChange: (id: LivingId) => void;
  readonly seconds: SecondsInMemory;
  /** The change each writing of the view showed. */
  readonly views: () => readonly RecordChange[];
  readonly writesView: (change: RecordChange) => void;
  readonly cores: Workers;
  readonly settings: MachineSettings;
}

/** One suite may have every worker, so one alone can hold them all; what it may have unset is slice-031h4's own cases'. */
const ALL_FOR_ONE: MachineSettings = { pool: { coresPercent: 95, maxWorkersPerSuite: 1000 } };

export const machineInMemory = (
  cores: Workers = 14,
  settings: MachineSettings = ALL_FOR_ONE,
): MachineInMemory => {
  const life = lifeInMemory();
  const lines: ShownWords[] = [];
  const ended: LivingId[] = [];
  const changing = new Set<LivingId>();
  const seconds = secondsInMemory(life);
  const views: RecordChange[] = [];
  return {
    record: recordInMemory(),
    life,
    seconds,
    views: () => views,
    writesView: (change) => {
      views.push(change);
    },
    cores,
    settings,
    lines: () => lines,
    says: (line) => {
      lines.push(line);
    },
    ended: () => ended,
    ends: (id) => {
      ended.push(id);
      life.goes(id);
      changing.delete(id);
    },
    busy: () => changing.size > 0,
    stopsInChange: (id) => {
      life.stops(id);
      changing.add(id);
    },
  };
};

const recordOn = ({ record, life, busy }: MachineInMemory): SharedFolderNeeds["record"] => ({
  running: record.running,
  endedOf: (run) =>
    [...record.suites.values()].filter((suite) => suite.run === run && suite.endedAt !== null),
  atOnce: (work) => {
    if (busy()) return { is: "busy" };
    const { changes, answer } = work({ running: record.running(), change: record.change() });
    record.apply(changes, life.now());
    return { is: "done", answer };
  },
});

const lifeOn = (
  { life, ends }: MachineInMemory,
  pid: Living["pid"],
): SharedFolderNeeds["life"] => ({
  hold: (id) => {
    life.holds(id, pid, false);
  },
  keep: life.keeps,
  living: life.living,
  clearDead: () => {},
  end: ({ id }) => {
    ends(id);
  },
});

/** The record was made long before any of this. */
const BEGAN_AT = momentSchema.parse("2026-12-24T01:00:00.000Z");

/** One process of it, and what the package is given there. */
export const processOn = (machine: MachineInMemory, pid: Living["pid"]): SharedFolderNeeds => ({
  record: recordOn(machine),
  life: lifeOn(machine, pid),
  lastChange: () => ({
    number: machine.record.change(),
    at: machine.record.changedAt() ?? BEGAN_AT,
  }),
  viewShows: () => machine.views().at(-1) ?? null,
  view: (_running, change) => {
    machine.writesView(change);
  },
  settings: () => machine.settings,
  cores: () => machine.cores,
  newId: {
    run: () => checkRunIdSchema.parse(randomUUID()),
    suite: () => suiteIdSchema.parse(randomUUID()),
  },
  from: () => {
    const { who, folder } = runOf();
    return { who, folder, branch: null, commit: null, uncommitted: null };
  },
  pid: () => pid,
  now: machine.life.now,
  pause: (wait) => {
    machine.seconds.pause(wait, pid);
  },
  eachSecond: (tick) => {
    machine.seconds.each(pid, tick);
  },
  asItEnds: (work) => {
    machine.seconds.last(pid, work);
  },
  say: {
    line: machine.says,
    waiting: (waitsFor, running) =>
      shownWords(`waits for ${waitsFor} workers, with ${running.length} running`),
  },
});
