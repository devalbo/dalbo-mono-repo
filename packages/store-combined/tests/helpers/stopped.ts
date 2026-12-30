import {
  type Agent,
  type DalboFacts,
  factTypeNameSchema,
  type HeldStore,
  JSONL_FS,
  type KeptOf,
} from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { type Note, type NotedRow, noteSchema } from "dalbo-store-interface";
import {
  begunAs,
  type NotesInMemory,
  type NoteSteps,
  notesInMemory,
} from "#tests/helpers/notes.ts";
import { combining, type Steps, type Together, togetherBy, TRIO } from "#tests/helpers/together.ts";

/** A write that was stopped once some of the stores had it, its note left there (slice-062g). */

export const STOPPED = sliceAddedFact({ sliceName: "stopped" });
export const NEXT = sliceAddedFact({ sliceName: "next" });
export const THIRD = sliceAddedFact({ sliceName: "third" });

export const fails = (): Promise<never> => Promise.reject(new Error("disk full"));

/** The stopped write's one row, as `author`'s. */
export const rowBy = (author: Agent): KeptOf<DalboFacts> => ({
  id: idOf(STOPPED, author),
  author,
  fact: STOPPED,
});
export const notedAs = ({ id, author }: KeptOf<DalboFacts>): NotedRow => ({
  type: factTypeNameSchema.parse("sliceAdded"),
  id,
  author,
});

/** The note a command of `by`'s left as it was stopped. */
export const goingBy = (by: Agent): Note =>
  noteSchema.parse({ ...begunAs("left"), is: "going", by, rows: [notedAs(rowBy(by))], into: TRIO });

/** The stores it's in, and what goes wrong as it's finished. */
export interface StoppedIn {
  readonly over: readonly HeldStore[];
  readonly steps: Partial<Steps>;
  readonly at: Partial<NoteSteps>;
  /** Whether they're still those that were opened, asked once the lock is had. */
  readonly stillCurrent: () => Promise<void>;
}
export const ALL: StoppedIn = {
  over: TRIO,
  steps: {},
  at: {},
  stillCurrent: () => Promise.resolve(),
};
export const NO_EVOLU: readonly HeldStore[] = [JSONL_FS, "sqlite"];
/** The two that take a row from anybody. */
export const PAIR: StoppedIn = { ...ALL, over: NO_EVOLU };

export interface Stopped extends Together {
  readonly notes: NotesInMemory;
  /** Which stores have the stopped row now. */
  readonly holders: () => Promise<readonly HeldStore[]>;
}

/** Stores together with a write of `by`'s stopped once those of `had` had it. */
export const stoppedBy = async (
  by: Agent,
  had: readonly HeldStore[],
  { over, steps, at, stillCurrent }: StoppedIn,
): Promise<Stopped> => {
  const notes = notesInMemory(at);
  const together = togetherBy(steps, over, { ...combining(), stillCurrent, noting: notes.noting });
  await Promise.all(had.map((store) => together.alone[store].keep([rowBy(by)])));
  notes.leave({ is: "note", note: goingBy(by) });
  return {
    ...together,
    notes,
    holders: async () => {
      const lists = await Promise.all(
        over.map((store) =>
          together.alone[store].list("sliceAdded").then((rows) => ({ store, rows })),
        ),
      );
      return lists
        .filter(({ rows }) => rows.some(({ sliceName }) => sliceName === STOPPED.sliceName))
        .map(({ store }) => store);
    },
  };
};
