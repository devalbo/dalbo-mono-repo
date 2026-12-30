import {
  type Agent,
  type FactSchemas,
  factTypeNameSchema,
  type HeldStore,
  StoreWriteError,
} from "dalbo-facts";
import type { GoingNote, NoteName, NotesUnderTheLock, RowToTake } from "dalbo-store-interface";

/**
 * Each write noted before the first store has any of it, so that one stopped between two stores can be finished by the next (slice-062g,
 * Design 1 and 4). The note goes once every store has the write, or none has, before the folder's lock is let go.
 */

/** Where the notes are kept, and what a new one says of the command that writes. */
export interface Noting {
  readonly notes: NotesUnderTheLock;
  /** Whose the rows of a write are. */
  readonly by: Agent;
  readonly begun: () => Omit<GoingNote, "is" | "by" | "rows" | "into">;
}

/** A write to be noted, asked once the folder's lock is had. */
export interface ToNote<S extends FactSchemas<S>, R> {
  readonly rows: readonly RowToTake<S>[];
  readonly put: () => Promise<R>;
  /** Whether the stores written before the one held open have it. */
  readonly isInOthers: () => boolean;
}

export interface NotesWrites<S extends FactSchemas<S>> {
  readonly write: <R>(write: ToNote<S, R>) => Promise<R>;
  /** A command's body: what's written in it is in every store only once `body` has ended well. */
  readonly body: <R>(body: () => Promise<R>) => Promise<R>;
}

/** The stores a write is for, and whether what's written in a command's body is kept only at its end. */
export interface NotedFor {
  readonly into: readonly HeldStore[];
  readonly keptAtTheEnd: boolean;
}

const nothing = (): void => {
  // the write's kept or undone whatever comes of its note: the next one takes it away
};

/** Whether some store may have what the write put there, so its note is to stay. */
const mayBeHeld = (thrown: Error, isInOthers: () => boolean): boolean =>
  isInOthers() || (thrown instanceof StoreWriteError && thrown.heldBy.length > 0);

class Noted<S extends FactSchemas<S>> implements NotesWrites<S> {
  readonly #noting: Noting;
  readonly #for: NotedFor;
  /** The notes of the running body's writes; null with none running. */
  #ofBody: readonly NoteName[] | null = null;

  constructor(noting: Noting, notedFor: NotedFor) {
    this.#noting = noting;
    this.#for = notedFor;
  }

  readonly write = async <R>({ rows, put, isInOthers }: ToNote<S, R>): Promise<R> => {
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

  readonly body = async <R>(body: () => Promise<R>): Promise<R> => {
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
    const about = begun();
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

/** Writes noted by `noting`; with none, as a store opened alone has, each just made. */
export const notedBy = <S extends FactSchemas<S>>(
  noting: Noting | null,
  notedFor: NotedFor,
): NotesWrites<S> =>
  noting === null
    ? { write: ({ put }) => put(), body: (body) => body() }
    : new Noted<S>(noting, notedFor);
