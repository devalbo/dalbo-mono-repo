import type { Living, Wait } from "#src/sharedDalboFolder.contract.ts";
import { type LivingId, type Moment, momentSchema } from "#src/sharedRecord.contract.ts";

/** Who's there on a computer in memory, and its clock, which moves only as somebody waits (slice-031h2). */
export interface LifeInMemory {
  readonly now: () => Moment;
  readonly seconds: () => Wait;
  readonly pause: (wait: Wait) => void;
  /** What happens as the clock comes to a second. */
  readonly at: (second: Wait, happens: () => void) => void;
  readonly living: () => readonly Living[];
  /** Its file, held; `moves` is one that keeps itself alive each second, by itself. */
  readonly holds: (id: LivingId, pid: Living["pid"], moves: ReturnType<typeof Boolean>) => void;
  readonly keeps: (id: LivingId) => void;
  readonly stops: (id: LivingId) => void;
  readonly goes: (id: LivingId) => void;
}

/** Nothing here waits so long but for good: a case that would is failed, and never hangs. */
const A_DAY = 86_400_000;
const BEGAN = Date.parse("2026-12-24T14:57:00.000Z");

export const lifeInMemory = (): LifeInMemory => {
  const living = new Map<LivingId, Living>();
  const moving = new Set<LivingId>();
  const happening = new Map<Wait, () => void>();
  const clock = new Map([["ms", 0]]);
  const ms = () => clock.get("ms") ?? 0;
  const now = () => momentSchema.parse(new Date(BEGAN + ms()).toISOString());
  const keeps = (id: LivingId) => {
    const its = living.get(id);
    if (its !== undefined) living.set(id, { ...its, keptAt: now() });
  };
  return {
    now,
    keeps,
    seconds: () => ms() / 1000,
    living: () => [...living.values()],
    at: (second, happens) => {
      happening.set(second, happens);
    },
    pause: (wait) => {
      clock.set("ms", ms() + wait);
      if (ms() > A_DAY) throw new Error("a day has gone by in a test, waiting");
      for (const id of moving) keeps(id);
      happening.get(ms() / 1000)?.();
    },
    holds: (id, pid, moves) => {
      living.set(id, { id, pid, keptAt: now() });
      if (moves) moving.add(id);
    },
    stops: (id) => {
      moving.delete(id);
    },
    goes: (id) => {
      living.delete(id);
      moving.delete(id);
    },
  };
};
