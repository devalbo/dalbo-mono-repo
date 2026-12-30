import type { ShownWords } from "dalbo-brands";
import {
  type Agent,
  type FactSchemas,
  type FactType,
  factTypeNameSchema,
  type HeldStore,
  type LockHold,
  StoreWriteError,
} from "dalbo-facts";
import type { FactIn } from "#src/whole/filled.ts";
import type {
  EndedNotes,
  GoingNote,
  Met,
  NoteName,
  NotesUnderTheLock,
  RowToTake,
} from "dalbo-store-interface";

/**
 * Each write noted before the first store has any of it, so that one stopped between two stores can be finished by the next (slice-062g,
 * Design 1 and 4). The note goes once every store has the write, or none has, before the folder's lock is let go.
 */

/** Where the notes are kept, and what a new one says of the command that writes. */
export interface Noting<S extends FactSchemas<S>> {
  readonly notes: NotesUnderTheLock & EndedNotes;
  /** Whose the rows of a write are. */
  readonly by: Agent;
  readonly begun: () => Promise<Omit<GoingNote, "is" | "by" | "rows" | "into">>;
  /** The fact again that a gap is of, by its kind's own schema. */
  readonly factIn: FactIn<S>;
  readonly kinds: readonly FactType<S>[];
  /** A note's file, from the store's folder, for whoever is told of it. */
  readonly fileOf: (name: NoteName) => ShownWords;
  /** Told of each stopped write that's met. */
  readonly met: (met: Met) => void;
  /** Told once of each stopped write that was dealt with under the lock, and which stores had it as it was found: none, where it never reached one. */
  readonly settled: (
    write: Pick<GoingNote, "process" | "at">,
    had: readonly HeldStore[],
  ) => Promise<void>;
}

/** A write to be noted, asked once the folder's lock is had. */
export interface ToNote<S extends FactSchemas<S>, R> {
  readonly hold: LockHold;
  readonly rows: readonly RowToTake<S>[];
  readonly put: () => Promise<R>;
  /** Whether the stores written before the one held open have it. */
  readonly isInOthers: () => boolean;
}

export interface NotesWrites<S extends FactSchemas<S>> {
  readonly write: <R>(write: ToNote<S, R>) => Promise<R>;
  /** A command's body: what's written in it is in every store only once `body` has ended well. */
  readonly body: <R>(hold: LockHold, body: () => Promise<R>) => Promise<R>;
}

/** The stores a write is for, and whether what's written in a command's body is kept only at its end. */
export interface NotedFor {
  readonly into: readonly HeldStore[];
  readonly keptAtTheEnd: boolean;
  /** Each write that was stopped, finished: done before anything is read or written under the lock. */
  readonly finish: (hold: LockHold) => Promise<void>;
}

const nothing = (): void => {
  // the write's kept or undone whatever comes of its note: the next one takes it away
};

/** Whether some store may have what the write put there, so its note is to stay. */
const mayBeHeld = (thrown: Error, isInOthers: () => boolean): boolean =>
  isInOthers() || (thrown instanceof StoreWriteError && thrown.heldBy.length > 0);

class Noted<S extends FactSchemas<S>> implements NotesWrites<S> {
  readonly #noting: Noting<S>;
  readonly #for: NotedFor;
  /** The notes of the running body's writes; null with none running. */
  #ofBody: readonly NoteName[] | null = null;

  constructor(noting: Noting<S>, notedFor: NotedFor) {
    this.#noting = noting;
    this.#for = notedFor;
  }

  readonly write = async <R>({ hold, rows, put, isInOthers }: ToNote<S, R>): Promise<R> => {
    // A body's were finished before it began, and its own notes aren't of stopped writes.
    if (this.#ofBody === null) await this.#for.finish(hold);
    // Nothing to write is nothing to finish.
    if (rows.length === 0) return put();
    const name = await this.#begin(rows);
    try {
      const written = await put();
      await this.#isKept(name);
      return written;
    } catch (error) {
      if (error instanceof Error && !mayBeHeld(error, isInOthers)) await this.#takeAway(name);
      throw error;
    }
  };

  readonly body = async <R>(hold: LockHold, body: () => Promise<R>): Promise<R> => {
    await this.#for.finish(hold);
    this.#ofBody = [];
    try {
      const ended = await body();
      await Promise.all(this.#ofBody.map((name) => this.#takeAway(name)));
      return ended;
    } finally {
      this.#ofBody = null;
    }
  };

  async #begin(rows: readonly RowToTake<S>[]): Promise<NoteName> {
    const { notes, begun, by } = this.#noting;
    const about = await begun();
    await notes.begin({
      ...about,
      is: "going",
      by,
      rows: rows.map(({ id, author, fact }) => ({
        type: factTypeNameSchema.parse(fact.type),
        id,
        author,
      })),
      into: [...this.#for.into],
    });
    return about.name;
  }

  async #isKept(name: NoteName): Promise<void> {
    if (this.#ofBody === null || !this.#for.keptAtTheEnd) {
      await this.#takeAway(name);
      return;
    }
    this.#ofBody = [...this.#ofBody, name];
  }

  #takeAway(name: NoteName): Promise<void> {
    return this.#noting.notes.takeAway(name).catch(nothing);
  }
}

/** Writes noted nowhere, as those of stores put together with no notes are: each just made. */
export const UNNOTED: Pick<NotesWrites<never>, "body"> & {
  readonly write: <R>(write: Pick<ToNote<never, R>, "put">) => Promise<R>;
} = { write: ({ put }) => put(), body: (_hold, body) => body() };

/** Writes noted by `noting`. */
export const notedBy = <S extends FactSchemas<S>>(
  noting: Noting<S>,
  notedFor: NotedFor,
): NotesWrites<S> => new Noted<S>(noting, notedFor);
