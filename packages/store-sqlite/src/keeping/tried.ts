import { type Clock, type DurationMs, type LockWaitMs, msSince, StoreLocked } from "dalbo-facts";
import { type Migration, StoreUnwritableError } from "dalbo-store-interface";
import type { SqliteWaiting } from "#src/given.ts";
import { errcodeOf, isBusy, primary } from "#src/reason.ts";
import { sqliteLocked, unseenWait } from "#src/sqliteFile.ts";
import type { SqliteFile } from "#src/sqliteStore.ts";
import { CHANGING, type ListRead, metWith, stillUnread, type Unread } from "./listRead.ts";

/** A store's list, tried again while SQLite is momentarily unable to give it (slice-033; F2). */

/**
 * SQLite's busy, locked, read-only and can't-open: what a store being opened, closed or made gives a
 * moment. Compared by the primary code, the low byte, so the extended codes count too: a reader
 * beside a store being opened is given 261, busy while the `-wal` is recovered, and one that reads
 * with `readonly_shm` is given read-only (8) when the `-wal` needs a recovery it can't write.
 */
const MOMENTARY = new Set([5, 6, 8, 14]);

/** What one try came to: a look's end, or what's to be tried again and whether it was SQLite's busy. */
type OneTry =
  | { readonly is: "ended"; readonly gave: ListRead }
  | { readonly is: "again"; readonly waited: Unread; readonly busy: boolean };

const triedOnce = (once: () => readonly Migration[] | null): OneTry => {
  try {
    const list = once();
    if (list === null) return { is: "again", waited: CHANGING, busy: false };
    return { is: "ended", gave: { migrations: list } };
  } catch (error) {
    if (error instanceof StoreUnwritableError) throw error;
    const code = errcodeOf(error);
    const met = metWith(error instanceof Error ? error : new Error(String(error)));
    if (code === null || !MOMENTARY.has(primary(code))) return { is: "ended", gave: met };
    return { is: "again", waited: met, busy: isBusy(error) };
  }
};

/** A look at `file`: how it's tried, for how long, and the time it's been. */
interface Looking {
  readonly file: SqliteFile;
  readonly once: () => readonly Migration[] | null;
  readonly waitMs: LockWaitMs;
  readonly clock: Pick<Clock, "sleep">;
  readonly since: () => DurationMs;
}

/** How a look ended: what it read, or its refusal; and whether any try of it was busy. */
interface LookEnded {
  readonly gave: ListRead | StoreLocked;
  readonly met: boolean;
}

/** Tried every 2 ms until it gives a list or the time it's been is `waitMs`; `met`, whether a try before was busy. */
const tried = async (looking: Looking, met: boolean): Promise<LookEnded> => {
  const { file, once, waitMs, clock, since } = looking;
  const now = triedOnce(once);
  if (now.is === "ended") return { gave: now.gave, met };
  const { waited, busy } = now;
  if (since() >= waitMs) {
    const gave = busy ? sqliteLocked(file, waitMs, since()) : stillUnread(waited, waitMs);
    return { gave, met: met || busy };
  }
  await clock.sleep(2);
  return tried(looking, met || busy);
};

/**
 * Tries `once` until it gives a list: a try that gives null (the files moved under it), and
 * SQLite's momentary errors, are tried again every 2 ms for up to `lockWait`'s time. Busy past it,
 * another dalbo holds `file`: `StoreLocked`, never unreadable (slice-033). Anything else, or
 * another momentary one past the wait, is the file unreadable, in SQLite's words; but one that can't
 * be written is thrown on: it's a good store (slice-031a). Its wait is told
 * once, as the whole look ends, if any try was busy (slice-033a).
 */
export const retried = async (
  file: SqliteFile,
  once: () => readonly Migration[] | null,
  { lockWait, timing: { clock, times } }: SqliteWaiting,
): Promise<ListRead> => {
  const from = clock.now();
  const { gave, met } = await tried(
    { file, once, waitMs: lockWait.ms(), clock, since: () => msSince(clock, from) },
    false,
  );
  if (met) times.waited(unseenWait(msSince(clock, from)));
  if (gave instanceof StoreLocked) {
    times.refused("sqlite");
    throw gave;
  }
  return gave;
};
