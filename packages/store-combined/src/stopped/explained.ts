import type { FactSchemas } from "dalbo-facts";
import type {
  EndedNote,
  GoingNote,
  Met,
  Note,
  NoteFound,
  NoteName,
  ParityGap,
} from "dalbo-store-interface";
import type { Noting } from "#src/stopped/noted.ts";

/**
 * Which gaps a read meets are of a write that was stopped, by its note (slice-062g, Design 6): the rows are given then, and nothing is
 * written. Any other gap is refused, as is one that a note has but not as it is.
 */

/** What the notes say of some gaps: those they say nothing of, and each note that says something. */
export interface Explained {
  readonly unexplained: readonly ParityGap[];
  readonly notes: readonly (GoingNote | EndedNote)[];
  /** Each that couldn't be read, so that a gap which may be its own is refused with it named. */
  readonly unreadable: readonly NoteName[];
}
type Explains = (gaps: readonly ParityGap[]) => Promise<Explained>;

export interface ExplainedBy {
  /** By what was looked at under the lock before: a write under way has a note too, and may yet be undone. */
  readonly withNoLock: Explains;
  /** By any note, since nobody else is writing. */
  readonly underTheLock: Explains;
}

/** Whether it's that note's: a row it was writing that a store lacks, or, once looked at, just what it says is lacking. */
const isOf = (note: GoingNote | EndedNote, { type, id, missingFrom }: ParityGap): boolean => {
  if (missingFrom === "neither") return false;
  if (note.is === "going") return note.rows.some((row) => row.id === id && row.type === type);
  return note.lacking.some(
    ({ row, notIn }) => row.id === id && row.type === type && notIn === missingFrom,
  );
};

const metAs = (note: GoingNote | EndedNote): Met =>
  note.is === "going" ? { is: "next-write-finishes", note } : { is: "waits-for-its-author", note };

/** The gaps by what `found` has, each note that explains one told. */
const explainedIn = (
  gaps: readonly ParityGap[],
  found: readonly NoteFound<Note>[],
  met: (met: Met) => void,
): Explained => {
  const unfinished = found.flatMap((one) =>
    one.is === "note" && one.note.is !== "finished" ? [one.note] : [],
  );
  const notes = unfinished.filter((note) => gaps.some((gap) => isOf(note, gap)));
  for (const note of notes) met(metAs(note));
  return {
    unexplained: gaps.filter((gap) => !notes.some((note) => isOf(note, gap))),
    notes,
    unreadable: found.flatMap((one) => (one.is === "unreadable" ? [one.name] : [])),
  };
};

const nothingSaid: Explains = (gaps) =>
  Promise.resolve({ unexplained: gaps, notes: [], unreadable: [] });

/** With no gap, no note is looked for. */
export const explainedBy = <S extends FactSchemas<S>>(noting: Noting<S> | null): ExplainedBy => {
  if (noting === null) return { withNoLock: nothingSaid, underTheLock: nothingSaid };
  const { notes, met } = noting;
  const by =
    (looked: () => Promise<readonly NoteFound<Note>[]>): Explains =>
    async (gaps) => {
      if (gaps.length === 0) return { unexplained: [], notes: [], unreadable: [] };
      const found = await looked();
      return explainedIn(gaps, found, met);
    };
  return { withNoLock: by(notes.ended), underTheLock: by(notes.all) };
};
