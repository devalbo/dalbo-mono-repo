import type { HeldLock, LockTiming } from "#src/basics/lockTiming.ts";
import type { DurationMs } from "#src/kinds/brands.ts";
import {
  type Holder,
  type HolderNotes,
  LOOKS_EVERY_MS,
  type NoteFound,
  type WaitSeen,
} from "#src/stores/holder.contract.ts";
import { msSince } from "#src/stores/lockWait.ts";
import { notHad, StoreLocked } from "#src/stores/storeLocked.ts";
import type { StoreFolder } from "#src/stores/storeWhere.ts";

/** Who has a lock, as one that waits for it sees it, and as the one that has it says (slice-033d1). */

/** Which lock, in which store's folder. */
interface Which {
  readonly folder: StoreFolder;
  readonly lock: HeldLock;
}

/** One hold, by the note that was found of it, and when it was first seen and last. */
interface Looked extends NoteFound {
  readonly first: ReturnType<LockTiming["clock"]["now"]>;
  readonly last: ReturnType<LockTiming["clock"]["now"]>;
}

/** Looks at who has a lock while it's waited for. */
export interface Watching {
  /** Looks now. */
  readonly look: () => Promise<void>;
  /** Looks, if it hasn't in the last 200 ms. */
  readonly lookIfDue: () => Promise<void>;
  /** All it saw, for a wait of so long. */
  readonly seen: (waitedMs: DurationMs) => WaitSeen;
}

/** Two holds by one process are two, by when each began. */
type HoldKey = `${Holder["process"]} ${Holder["since"]} ${Holder["command"]}`;
const keyOf = ({ process, since, command }: Holder): HoldKey => `${process} ${since} ${command}`;

export const watching = ({ clock, naming }: LockTiming, { folder, lock }: Which): Watching => {
  const notes = naming.notesIn(folder);
  const holds = new Map<HoldKey, Looked>();
  const looked: Looked["last"][] = [];
  const look: Watching["look"] = async () => {
    const now = clock.now();
    looked.push(now);
    const found = await notes.who(lock);
    if (found === null) return;
    const key = keyOf(found.holder);
    holds.set(key, { ...found, first: holds.get(key)?.first ?? now, last: now });
  };
  return {
    look,
    lookIfDue: async () => {
      const last = looked.at(-1);
      if (last === undefined || clock.now() - last >= LOOKS_EVERY_MS) await look();
    },
    seen: (waitedMs) => ({
      lock,
      waitedMs,
      seen: [...holds.values()].map(({ beside, holder, first, last }) => ({
        beside,
        holder,
        seenForMs: msSince({ now: () => last }, first),
      })),
    }),
  };
};

/** `body` with the lock's note beside it: left as it starts, and taken away as it ends, before the lock's let go. */
export const noted = async <R>(
  { naming }: LockTiming,
  { folder, lock }: Which,
  body: () => Promise<R>,
): Promise<R> => {
  const notes: HolderNotes = naming.notesIn(folder);
  await notes.had(lock, naming.me());
  try {
    return await body();
  } finally {
    await notes.letGo(lock);
  }
};

/** `run`, which waits where nothing can look while it does, as a migration: refused, who has the lock is looked at once. */
export const namedOnce = async <R>(
  { naming }: LockTiming,
  run: () => R | Promise<R>,
): Promise<R> => {
  try {
    return await run();
  } catch (error) {
    if (!(error instanceof StoreLocked) || error.wait.seen.length > 0) throw error;
    const { folder, waitMs, wait } = error;
    const found = await naming.notesIn(folder).who(wait.lock);
    if (found === null) throw error;
    const seenForMs = msSince({ now: () => 0 }, 0);
    return notHad(folder, waitMs, { ...wait, seen: [{ ...found, seenForMs }] });
  }
};
