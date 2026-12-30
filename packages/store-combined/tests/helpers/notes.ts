import { shownWords } from "dalbo-brands";
import {
  agentSchema,
  commandNameSchema,
  type DalboFacts,
  dalboVersionSchema,
  FACT_TYPES,
  factOfSchema,
  FACTS,
  type HeldStore,
  pidSchema,
  timestampSchema,
} from "dalbo-facts";
import {
  type EndedNote,
  type GoingNote,
  type Met,
  type Note,
  type NoteFound,
  type NoteName,
  noteNameSchema,
} from "dalbo-store-interface";
import type { Noting } from "dalbo-store-combined";
import { ME } from "#tests/helpers/together.ts";

/** A stopped write as its log is told of it. */
interface Settled extends Pick<GoingNote, "process" | "at"> {
  readonly had: readonly HeldStore[];
}

/** Notes kept in memory, and each as it was begun. */
export interface NotesInMemory {
  readonly noting: Noting<DalboFacts>;
  /** What was met of stopped writes, in turn. */
  readonly met: readonly Met[];
  /** Each stopped write that was dealt with, and which stores had any of it. */
  readonly settled: readonly Settled[];
  /** One left there, by a command that was stopped, or by nobody that can be read. */
  readonly leave: (found: NoteFound<Note>) => void;
  /** Those there now. */
  readonly found: () => readonly NoteFound<Note>[];
  /** Every note that was begun, whatever came of it. */
  readonly begun: readonly GoingNote[];
}

/** What's waited for as a note is begun, taken away, and written again: it isn't, where that rejects. */
export interface NoteSteps {
  readonly beginning: () => Promise<void>;
  readonly takingAway: () => Promise<void>;
  readonly lookingAt: () => Promise<void>;
}

const goesOn = (): Promise<void> => Promise.resolve();
const ALL_WELL: NoteSteps = { beginning: goesOn, takingAway: goesOn, lookingAt: goesOn };

/** Somebody else who writes. */
export const OTHER = agentSchema.parse("agent-b");

const ANY_FACT = factOfSchema(FACTS);

/** What a note says of the command that writes, by its place among the notes. */
export const begunAs = (
  at: Parameters<typeof String>[0],
): Awaited<ReturnType<Noting<DalboFacts>["begun"]>> => ({
  format: 1,
  name: noteNameSchema.parse(`20261229t161900-${String(at)}`),
  command: commandNameSchema.parse("slice add"),
  at: timestampSchema.parse("2026-12-29T16:19:00.000Z"),
  process: pidSchema.parse(4242),
  dalbo: dalboVersionSchema.parse("6aed73c1394adde261e31c73e397e38067268b0b"),
});

const nameOf = (one: NoteFound<Note>): NoteName => (one.is === "note" ? one.note.name : one.name);

const endedOf = (one: NoteFound<Note>): readonly NoteFound<EndedNote>[] => {
  if (one.is === "unreadable") return [one];
  return one.note.is === "ended" ? [{ is: "note", note: one.note }] : [];
};

/** Of dalbo's own kinds, each note's file where dalbo has it. */
const OF_FACTS: Pick<Noting<DalboFacts>, "kinds" | "factIn" | "fileOf"> = {
  kinds: FACT_TYPES,
  factIn: ({ type, fact: { id: _id, author: _author, ...fields } }) =>
    ANY_FACT.parse({ type, ...fields }),
  fileOf: (name) => shownWords(`unfinished/${name}.json`),
};

export const notesInMemory = (steps: Partial<NoteSteps>): NotesInMemory => {
  const { beginning, takingAway, lookingAt }: NoteSteps = { ...ALL_WELL, ...steps };
  const begun: GoingNote[] = [];
  const met: Met[] = [];
  const settled: Settled[] = [];
  const there = new Map<NoteName, NoteFound<Note>>();
  const leave = (one: NoteFound<Note>): void => {
    there.set(nameOf(one), one);
  };
  return {
    begun,
    met,
    settled,
    leave,
    found: () => [...there.values()],
    noting: {
      by: ME,
      begun: () => Promise.resolve(begunAs(begun.length)),
      ...OF_FACTS,
      met: (one) => {
        met.push(one);
      },
      settled: ({ process, at }, had) => {
        settled.push({ process, at, had });
        return Promise.resolve();
      },
      notes: {
        all: () => Promise.resolve([...there.values()]),
        ended: () => Promise.resolve([...there.values()].flatMap((one) => endedOf(one))),
        lookedAt: async (note) => {
          await lookingAt();
          leave({ is: "note", note });
        },
        begin: async (note) => {
          await beginning();
          begun.push(note);
          leave({ is: "note", note });
        },
        takeAway: async (name) => {
          await takingAway();
          there.delete(name);
        },
      },
    },
  };
};
