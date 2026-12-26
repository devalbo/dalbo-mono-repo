import type { Living, Wait } from "#src/sharedDalboFolder.contract.ts";
import type { LifeInMemory } from "./lifeInMemory.ts";

/** The ticks of each process on a computer in memory, moved by the test or by whoever waits (slice-031h2). */
export interface SecondsInMemory {
  /** A second or more that `pid` waits: its own loop is held, and everybody else's turns. */
  readonly pause: (wait: Wait, pid: Living["pid"] | null) => void;
  /** So many seconds go by, with nobody waiting. */
  readonly pass: (seconds: Wait) => void;
  readonly each: (pid: Living["pid"], tick: () => void) => void;
  readonly last: (pid: Living["pid"], work: () => void) => void;
  /** Its loop stops, though it's still there. */
  readonly stops: (pid: Living["pid"]) => void;
  /** It ends by itself: its last work done, and its files let go. */
  readonly ends: (pid: Living["pid"]) => void;
}

interface Of {
  readonly pid: Living["pid"];
  readonly work: () => void;
}

export const secondsInMemory = (life: LifeInMemory): SecondsInMemory => {
  const ticks: Of[] = [];
  const lasts: Of[] = [];
  const stopped = new Set<Living["pid"]>();
  const pause = (wait: Wait, pid: Living["pid"] | null) => {
    life.pause(wait);
    for (const each of ticks) if (each.pid !== pid && !stopped.has(each.pid)) each.work();
  };
  return {
    pause,
    pass: (seconds) => {
      for (const wait of Array.from({ length: seconds }, () => 1000)) pause(wait, null);
    },
    each: (pid, work) => {
      ticks.push({ pid, work });
    },
    last: (pid, work) => {
      lasts.push({ pid, work });
    },
    stops: (pid) => {
      stopped.add(pid);
    },
    ends: (pid) => {
      stopped.add(pid);
      for (const each of lasts) if (each.pid === pid) each.work();
      for (const each of life.living()) if (each.pid === pid) life.goes(each.id);
    },
  };
};
