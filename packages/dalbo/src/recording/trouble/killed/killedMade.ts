import { type ShownWords, shownWords } from "dalbo-brands";
import { type HeldLock, type Holder, whoseCommand } from "dalbo-facts";
import type { Note, NoteFound } from "dalbo-store-interface";
import {
  type KilledReport,
  killedReportSchema,
  type LockLeft,
  type WasWriting,
  wasWritingSchema,
} from "./killed.contract.ts";

/** What a killed command left, as its report has it (slice-062g, Design 10). */

/** A lock's note, left by a process that's gone. */
export interface NoteLeft {
  readonly lock: HeldLock;
  readonly holder: Holder;
}

/** What one process left: the note that was found first, and those beside its other locks. */
export interface AllLeft {
  readonly first: NoteLeft;
  readonly others: readonly NoteLeft[];
}

/** When it first had one of the locks it left. */
export const earliestOf = ({ first, others }: AllLeft): LockLeft["since"] =>
  others
    .map(({ holder }) => holder.since)
    .reduce((one, next) => (next < one ? next : one), first.holder.since);

const LOCK_SAID: Readonly<Record<HeldLock, ShownWords>> = {
  folder: shownWords("the folder's lock"),
  pages: shownWords("the pages' lock"),
  sqlite: shownWords("SQLite's lock"),
};

/**
 * What it was writing as it ended: its last write under the locks it left. One from before it had them was refused and said so, which
 * leaves a note too.
 */
export const wasWriting = (notes: readonly NoteFound<Note>[], left: AllLeft): WasWriting | null => {
  const since = earliestOf(left);
  const last = notes
    .flatMap((found) => (found.is === "note" && found.note.is === "going" ? [found.note] : []))
    .findLast(({ process, at }) => process === left.first.holder.process && at >= since);
  if (last === undefined) return null;
  const { at, dalbo, rows, into } = last;
  const kinds = [...Map.groupBy(rows, ({ type }) => type)];
  return wasWritingSchema.parse({
    at,
    dalbo,
    rows: kinds.map(([type, each]) => ({ type, many: each.length })),
    into,
    settled: null,
  });
};

/** What a report is made of. */
interface Killed extends Pick<KilledReport, "writing" | "found"> {
  readonly left: AllLeft;
}

const inWords = ({ left, writing, found }: Killed): ShownWords => {
  const { first, others } = left;
  const locks = [first, ...others].map(({ lock }) => LOCK_SAID[lock]).join(" and ");
  const rows = writing?.rows.map(({ type, many }) => `${many} ${type}`).join(", ");
  const wrote = rows === undefined ? "" : `, while it was writing ${rows}`;
  return shownWords(
    `${whoseCommand(first.holder)} ended with ${locks}${wrote}. Found by ${whoseCommand(found)}`,
  );
};

export const killedMade = (killed: Killed): KilledReport => {
  const { left, writing, found } = killed;
  const { process, clanker, command } = left.first.holder;
  return killedReportSchema.parse({
    is: "killed",
    process,
    clanker,
    command,
    locks: [left.first, ...left.others].map(({ lock, holder }) => ({ lock, since: holder.since })),
    writing,
    found,
    inWords: inWords(killed),
  });
};
