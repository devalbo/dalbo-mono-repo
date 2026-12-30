import {
  factId,
  checkFacts,
  checkKept,
  type FactId,
  type FactSchemas,
  type HeldWrite,
  type KeptOf,
  type LockHold,
  withIds,
  type Written,
  writtenOf,
} from "dalbo-facts";
import type { WriteUndoingStore } from "dalbo-store-interface";
import type { Opened } from "#src/keeping/opened.ts";
import { leave } from "#src/pages/leftToPage.ts";
import { appendRows, type Undo } from "./jsonWrite.ts";
import { refusedWith } from "./refusedWrite.ts";

/** The JSON store's writes, under a hold of its folder's lock (slice-003a3, chosen 1 and 2). */

/**
 * A write done, and what undoes it, under the same hold, for the trio (chosen 1). The pages it touches are written once
 * the store has been let go (slice-033c, Design 13a).
 */
interface JsonWritten extends Written {
  readonly undo: Undo;
}

/** Nothing written, so nothing to undo. */
const undoesNothing: Undo = () => Promise.resolve();

/** What's to be kept, and under which hold. */
interface ToKeep<S extends FactSchemas<S>> {
  readonly rows: readonly KeptOf<S>[];
  /** How many were asked for. */
  readonly given: Parameters<typeof writtenOf>[0];
  readonly hold: LockHold;
}

/** Rows that are on some page, left to be put on them once the store's let go. */
const leftToPages = async <S extends FactSchemas<S>>(
  { ports, files, left }: Opened<S>,
  paged: readonly FactId[],
): Promise<void> => {
  if (paged.length === 0) return;
  const file = await leave(ports.ops, files, paged).catch(refusedWith);
  left.add(file);
};

/** The lines appended, and what undoes it; with none, nothing's written. */
const appended = <S extends FactSchemas<S>>(
  { ports, files }: Opened<S>,
  adding: Parameters<typeof appendRows>[2],
): Undo | Promise<Undo> =>
  adding.rows.length === 0 ? undoesNothing : appendRows(ports.ops, files, adding);

/** The rows a log hasn't got, each id once, appended all or none (under the lock). */
const keptIn = async <S extends FactSchemas<S>>(
  opened: Opened<S>,
  { rows, given, hold }: ToKeep<S>,
): Promise<JsonWritten> => {
  const { pages, featureFlags } = opened.ports;
  const read = await opened.underHold.read(hold);
  // Used once: what's appended now, or left by a failure, isn't in it.
  opened.underHold.drop();
  const holding = new Set(read.rows.map(({ stored }) => stored.id));
  const fresh = rows.filter(
    ({ id }, at) => !holding.has(id) && rows.findIndex((row) => row.id === id) === at,
  );
  const lines = fresh.map(({ id, author, fact }) => ({ ...fact, id, author }));
  // Read before the facts are, so a config that can't be read refuses the write, and none of it is kept.
  if (lines.some((line) => pages.mayTouchFlagged(line))) await featureFlags();
  await leftToPages(
    opened,
    lines.filter((line) => pages.mayTouch(line)).map(({ id }) => id),
  );
  const undone = await appended(opened, { read, rows: lines });
  return {
    ...writtenOf(
      given,
      fresh.map(({ id }) => id),
    ),
    undo: () => {
      opened.underHold.drop();
      return undone();
    },
  };
};

/** A hold of this store's folder's lock, or refused. */
const heldHere = <S extends FactSchemas<S>>(opened: Opened<S>, hold: LockHold): void => {
  if (hold.folder !== opened.place.lockFolder)
    throw new Error(`a hold of ${hold.folder}'s lock, not ${opened.place.lockFolder}'s`);
};

/** Its writes under a hold, for the trio and for its own `write` and `keep` (chosen 1 and 2). */
export const heldWritesOf = <S extends FactSchemas<S>>(
  opened: Opened<S>,
): Pick<WriteUndoingStore<S>, HeldWrite> => ({
  writeHeld: async (facts, hold) => {
    heldHere(opened, hold);
    checkFacts(opened.schemas, facts, opened.lists);
    const ids = await withIds(facts, opened.author, factId);
    const rows = [...ids].map(([id, fact]) => ({ id, author: opened.author, fact }));
    return keptIn(opened, { rows, given: facts, hold });
  },
  keepHeld: (rows, hold) =>
    Promise.resolve().then(() => {
      heldHere(opened, hold);
      checkKept(opened.schemas, rows);
      return keptIn(opened, { rows, given: rows, hold });
    }),
});
