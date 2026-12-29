import { type Inferred } from "dalbo-brands";
import {
  type Agent,
  agentSchema,
  factIdSchema,
  type FactSchemas,
  factTypeNameSchema,
  type HeldStore,
  heldStoreSchema,
  type KeptOf,
} from "dalbo-facts";
import { z } from "zod";

/**
 * slice-062f's third part: what every store looked after answers beside `StoreKeeping`, so that `facts copy` and `facts migrate` ask the same of one store and of several. By cl-albo1, 2026-12-29. In `packages/store-interface/src/`.
 *
 * `store-combined`'s keeping is a `StoreKeeping` with this, and so is each store's. **Every store's name here is slice-062e's `StoreNamed`,** shown and never decided by: `heldStoreSchema` stands for it, since that isn't on `main` yet.
 */

/** A row that was given to a store, or that it still lacks. */
export const rowOfASchema = z.strictObject({
  type: factTypeNameSchema,
  id: factIdSchema,
  /** Null for one with none: no store takes it as anybody's. */
  author: agentSchema.nullable(),
});
export type RowOfA = Inferred<typeof rowOfASchema>;

/** A row copied is somebody's, always. */
export const copiedSchema = z.strictObject({
  row: rowOfASchema.extend({ author: agentSchema }),
  to: heldStoreSchema,
});
/** `why`: its author's to copy, as Evolu takes a row from its author alone; or it has none, and no store takes it. */
export const leftSchema = z
  .strictObject({
    row: rowOfASchema,
    missingFrom: heldStoreSchema,
    why: z.enum(["its-authors-to-copy", "has-no-author"]),
  })
  .refine(({ row, why }) => (row.author === null) === (why === "has-no-author"), {
    error: "a row is left for its author, or for having none",
  });

/** What making a store whole did. */
export const madeWholeSchema = z.discriminatedUnion("is", [
  /** One store by itself: there's nothing to copy between, and nothing was looked at. */
  z.strictObject({ is: z.literal("one") }),
  z.strictObject({
    is: z.literal("several"),
    /** Those that were lost, made again and filled from the others. */
    made: z.array(heldStoreSchema),
    copied: z.array(copiedSchema),
    left: z.array(leftSchema),
  }),
]);
export type MadeWhole = Inferred<typeof madeWholeSchema>;

/** Why a store can't take a row: its author has no database on this computer, where each has their own; or it's over the store's size. */
export const cantTakeWhySchema = z.enum(["its-author-isnt-here", "too-big"]);
/** Asked of each store before `facts migrate` changes any, by who runs it: they're given a database where they have none, so theirs is never `its-author-isnt-here`. Nothing is written. A store that takes anybody's, of any size, answers none. */
export interface SaysWhatItCantTake<S extends FactSchemas<S>> {
  readonly cantTake: (
    runner: Agent,
    rows: readonly KeptOf<S>[],
  ) => Promise<
    readonly { readonly row: RowOfA; readonly why: Inferred<typeof cantTakeWhySchema> }[]
  >;
}

/**
 * **Asked under the folder's lock.** `madeWhole` fills each store with what the others have and it hasn't, a lost one first, made apart and put in its place once whole, and takes away the notes of stopped writes that it leaves
 * nothing of. Stopped partway it throws `CopyStoppedError`, which moves from `dalbo` as it is; asked again, it goes on. It never makes a page: that's for whoever took the lock, once it's let go.
 */
export interface KeptWhole {
  /** Of the stores it's made of, those whose files aren't there: for one store, none or itself. */
  readonly missing: () => readonly HeldStore[];
  /** In a store that takes a row from its author alone, `runner`'s are filled, and the rest are left. */
  readonly madeWhole: (runner: Agent) => Promise<MadeWhole>;
}

/** What a backup of a store has in it that whoever keeps it should know of; `nothing-kept` for a store that's never backed up, as git has its history. */
export const backupHoldsSchema = z.enum(["its-facts", "its-secrets", "nothing-kept"]);
/** What there is to say of a store brought up: the migrations it hadn't had, or whose databases were opened. */
export const saidOfUpSchema = z.enum(["migrations", "authors"]);

/** **Each store's to say, so that `facts migrate` asks what a store can do, and never which it is** (software principle 21, devalbo, 2026-12-29T20:39:42.939Z). What it prints is what it prints today. */
export interface SaysOfItsUpkeep {
  readonly backupHolds: Inferred<typeof backupHoldsSchema>;
  readonly saidOfUp: Inferred<typeof saidOfUpSchema>;
}
