import { defaultBranded, type Inferred } from "dalbo-brands";
import {
  agentSchema,
  commandNameSchema,
  type Agent,
  type FactId,
  type FactOf,
  type FactSchemas,
  factIdSchema,
  factTypeNameSchema,
  dalboVersionSchema,
  heldStoreSchema,
  pidSchema,
  timestampSchema,
} from "dalbo-facts";
import { z } from "zod";

/** slice-062f's second part: a write that was stopped between two stores is finished by the next one. By cl-albo1, 2026-12-29. In `packages/store-interface/src/`: `dalbo`'s adapters keep the notes on the disk, and `store-combined` has no zod (cl-vk7/968). */

/** One note's name, its file's too: a new one for each write. */
export const noteNameSchema = defaultBranded(
  "NoteName",
  z.string().regex(/^[0-9a-z-]{8,64}$/u, "a note's name, as 20261229t161900-3f9ab2c1"),
).schema();
export type NoteName = Inferred<typeof noteNameSchema>;

/** A row of a write, by its kind and id, and whose it is: where a store takes a fact from its author alone, only they can finish it there. */
export const notedRowSchema = z.strictObject({
  type: factTypeNameSchema,
  id: factIdSchema,
  /** Null for an old row that never had one, which can come by an import. */
  author: agentSchema.nullable(),
});
export type NotedRow = Inferred<typeof notedRowSchema>;

const writeSchema = {
  format: z.literal(1),
  name: noteNameSchema,
  /** The command's name alone, as `slice add`: nothing that was typed after it. */
  command: commandNameSchema,
  /** Who ran it. A row's own author may be another's, in a copy or an import. */
  by: agentSchema,
  at: timestampSchema,
  /** The process that was writing, by which this and the lock's `holder` note are known for one. */
  process: pidSchema,
  /** Which dalbo it was, for the log of what was killed, `killed.contract.ts`. */
  dalbo: dalboVersionSchema,
  rows: z.array(notedRowSchema).min(1),
  /** The stores it was for, two or three. */
  into: z.array(heldStoreSchema).min(2),
};
/**
 * A note. **`going`: a write that's under way, or was stopped, and only whoever has the folder's lock can tell which:** to anybody else it says nothing. `ended`: looked at under the lock, and `lacking` is
 * exactly what isn't there yet, till the rows' own author writes, which anybody may trust. `finished`: every store has it, by somebody else's write, and its `by` hasn't been told; it explains no gap.
 */
export const noteSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("going"), ...writeSchema }),
  z.strictObject({
    is: z.literal("ended"),
    ...writeSchema,
    lacking: z.array(z.strictObject({ row: notedRowSchema, notIn: heldStoreSchema })).min(1),
  }),
  z.strictObject({ is: z.literal("finished"), ...writeSchema }),
]);
export type Note = Inferred<typeof noteSchema>;
export type GoingNote = Extract<Note, { readonly is: "going" }>;
export type FinishedNote = Extract<Note, { readonly is: "finished" }>;
export type EndedNote = Extract<Note, { readonly is: "ended" }>;

/** A note as it's found. `unreadable`: it's let be and finishes nothing, so its gap is refused, and the file is named. */
export type NoteFound<N extends Note> =
  | { readonly is: "note"; readonly note: N }
  | { readonly is: "unreadable"; readonly name: NoteName };

/** What anybody may ask, with no lock. */
export interface EndedNotes {
  readonly ended: () => Promise<readonly NoteFound<EndedNote>[]>;
}
/** The notes, for whoever has the folder's lock: a caller without it can't be given these. */
export interface NotesUnderTheLock {
  /** Oldest first, both sorts. */
  readonly all: () => Promise<readonly NoteFound<Note>[]>;
  /** Kept whole and synced before it returns: a store may be written next. */
  readonly begin: (note: GoingNote) => Promise<void>;
  /** In the place of its `going` one, whole and synced. */
  readonly lookedAt: (note: EndedNote | FinishedNote) => Promise<void>;
  /** Not synced: one that comes back after a power cut is of a write that every store has, and goes again. */
  readonly takeAway: (name: NoteName) => Promise<void>;
}

/** Asked of each store before a write is noted: what it would refuse for good, whoever asked and whenever. The error it would throw; null where it would take them all. Evolu refuses a row over its size. */
export interface SaysWhatItNeverTakes<S extends FactSchemas<S>> {
  readonly neverTakes: (
    rows: readonly {
      /** So that what it throws names the row. */
      readonly id: FactId;
      readonly author: Agent | null;
      readonly fact: FactOf<S>;
    }[],
  ) => Error | null;
}

/**
 * Of a command that makes a new thing each time, `slice add` and `sliks tx`: whether what it's about to write is what's kept already of its author's stopped write.
 * Every row is compared, whole, but for the time, the number and each id made from those, as a message's own in its other rows.
 * In its catalog entry, as `makesANewOne`. `kept` are the note's rows of the command's own kinds, read back once they're in every store, without the author's waiting runs.
 */
export type SameThing<S extends FactSchemas<S>> = (
  kept: readonly FactOf<S>[],
  asked: readonly FactOf<S>[],
) => boolean;

/** What was finished, or found unfinished: the rows are named in the line as `facts copy` names them. */
export const metSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("finished"), note: noteSchema }),
  /** `slice add` or `sliks tx`, asked by the same author for the same thing, by `SameThing`, whoever finished it: this one writes nothing, `WRITE_FINISHED`, and typed again it goes on. */
  z.strictObject({ is: z.literal("finished-its-own"), note: noteSchema }),
  /** Finished by somebody else, and told to its author by another command of theirs, which goes on. */
  z.strictObject({ is: z.literal("was-finished"), note: noteSchema }),
  z.strictObject({ is: z.literal("waits-for-its-author"), note: noteSchema }),
  /** A read met it under the lock: the rows were given, and nothing was written. */
  z.strictObject({ is: z.literal("next-write-finishes"), note: noteSchema }),
]);
export type Met = Inferred<typeof metSchema>;
