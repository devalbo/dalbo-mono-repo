import type { EndedNote, Filled, Note, NotesUnderTheLock } from "dalbo-store-interface";
import { headOf } from "#src/stopped/headOf.ts";

/**
 * The notes of stopped writes, once the stores are made whole (slice-062h, Design 2): one whose every row is where it's to be goes, and one that a row
 * is still left for says just what's lacking. One that's of a write every store has is let be, for its author to be told of.
 */
/** The notes there are, but for beginning one. */
export type NotesSeen = Omit<NotesUnderTheLock, "begin">;

const nothing = (): void => {
  // the stores are whole whatever comes of the note: the next to have the lock finds it the same
};

const lackingOf = (note: Note, left: Filled["left"]): EndedNote["lacking"] =>
  left.flatMap(({ row, missingFrom }) =>
    note.rows.some(({ id }) => id === row.id) ? [{ row, notIn: missingFrom }] : [],
  );

/** `knows` says whether a note's every kind is this dalbo's: a later one's is let be, and its to finish. */
export const notesSeenTo = async (
  notes: NotesSeen,
  left: Filled["left"],
  knows: (note: Note) => boolean,
): Promise<void> => {
  const found = await notes.all();
  for (const one of found) {
    if (one.is === "note" && one.note.is !== "finished" && knows(one.note)) {
      const { note } = one;
      const lacking = lackingOf(note, left);
      const seenTo =
        lacking.length === 0
          ? notes.takeAway(note.name)
          : notes.lookedAt({ ...headOf(note), is: "ended", lacking });
      await seenTo.catch(nothing);
    }
  }
};
