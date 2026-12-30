import type { Agent, CommandName } from "dalbo-facts";
import type { Met, Note, NoteName } from "dalbo-store-interface";

/** What a command met of writes that were stopped (slice-062g, Design 8 and 9): gathered as the stores meet them, and said once the command is done. */

export interface Meetings {
  /** Each note once, as it was last met: one that a read found is most often finished by the write after it. */
  readonly all: () => readonly Met[];
  readonly add: (met: Met) => void;
}

export const meetingsNone = (): Meetings => {
  const byNote = new Map<NoteName, Met>();
  return {
    all: () => [...byNote.values()],
    add: (met) => {
      byNote.set(met.note.name, met);
    },
  };
};

/** Each that's in every store now, and was `me`'s own `command`: what's typed now may be the same thing again. */
export const ownFinished = ({ all }: Meetings, me: Agent, command: CommandName): readonly Note[] =>
  all().flatMap(({ is, note }) =>
    (is === "finished" || is === "was-finished") && note.by === me && note.command === command
      ? [note]
      : [],
  );
