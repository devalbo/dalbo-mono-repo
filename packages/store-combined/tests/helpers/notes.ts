import { commandNameSchema, dalboVersionSchema, pidSchema, timestampSchema } from "dalbo-facts";
import { type GoingNote, noteNameSchema } from "dalbo-store-interface";
import type { Noting } from "dalbo-store-combined";
import { ME } from "#tests/helpers/together.ts";

/** Notes kept in memory, and each as it was begun. */
export interface NotesInMemory {
  readonly noting: Noting;
  /** Every note that was begun, whatever came of it. */
  readonly begun: readonly GoingNote[];
  /** The names of those that are there now. */
  readonly there: () => readonly GoingNote["name"][];
}

/** What's waited for as a note is begun, and as one is taken away: it isn't, where that rejects. */
export interface NoteSteps {
  readonly beginning: () => Promise<void>;
  readonly takingAway: () => Promise<void>;
}

const goesOn = (): Promise<void> => Promise.resolve();

export const notesInMemory = (steps: Partial<NoteSteps>): NotesInMemory => {
  const { beginning, takingAway }: NoteSteps = { beginning: goesOn, takingAway: goesOn, ...steps };
  const begun: GoingNote[] = [];
  const there = new Set<GoingNote["name"]>();
  return {
    begun,
    there: () => [...there],
    noting: {
      by: ME,
      begun: () => ({
        format: 1,
        name: noteNameSchema.parse(`20261229t161900-${String(begun.length)}`),
        command: commandNameSchema.parse("slice add"),
        at: timestampSchema.parse("2026-12-29T16:19:00.000Z"),
        process: pidSchema.parse(4242),
        dalbo: dalboVersionSchema.parse("6aed73c1394adde261e31c73e397e38067268b0b"),
      }),
      notes: {
        all: () => Promise.resolve([]),
        lookedAt: goesOn,
        begin: async (note) => {
          await beginning();
          begun.push(note);
          there.add(note.name);
        },
        takeAway: async (name) => {
          await takingAway();
          there.delete(name);
        },
      },
    },
  };
};
