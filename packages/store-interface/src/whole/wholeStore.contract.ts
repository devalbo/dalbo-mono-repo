import { type Inferred } from "dalbo-brands";
import {
  type Agent,
  agentSchema,
  factIdSchema,
  type FactSchemas,
  type FactStore,
  factTypeNameSchema,
  filePathSchema,
  type HeldStore,
  heldStoreSchema,
  type KeptOf,
} from "dalbo-facts";
import { z } from "zod";
import type { KeepsPages } from "#src/someStores.contract.ts";
import type { CopiesItself, KeepsItsList, StoreKeeping } from "#src/storeKeeping.contract.ts";
import { type copiedBySchema, inStoreSchema } from "#src/storeSays.contract.ts";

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

/** The row's fields as stored, as `ParityGap` has them: a store knows nothing of slices, and whoever prints says the row by them, `sliceAdded slice-001 …`, as today (cl-rv1/1118). */
const fieldsSchema = z.looseObject({});

/** A row copied is somebody's, always. */
export const copiedSchema = z.strictObject({
  row: rowOfASchema.extend({ author: agentSchema }),
  fact: fieldsSchema,
  to: heldStoreSchema,
});
/** `why`: its author's to copy, as Evolu takes a row from its author alone; or it has none, and no store takes it. */
export const leftSchema = z
  .strictObject({
    row: rowOfASchema,
    fact: fieldsSchema,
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
 * nothing of. Stopped partway it throws `CopyStoppedError`, which moves from `dalbo` with which store stopped, why, what there was to copy and which had theirs, `dalbo` making its trouble report's `Writing` of that; asked again, it goes on. It never makes a page: that's for whoever took the lock, once it's let go.
 */
export interface KeptWhole {
  /** Of the stores it's made of, those whose files aren't there: for one store, none or itself. */
  readonly missing: () => readonly HeldStore[];
  /** In a store that takes a row from its author alone, `runner`'s are filled, and the rest are left. */
  readonly madeWhole: (runner: Agent) => Promise<MadeWhole>;
}

/** What a backup has in it that whoever keeps it should know of. */
export const backupHoldsSchema = z.enum(["its-facts", "its-secrets"]);
/** Where a store is kept: a file or folder of the store's folder, or a folder elsewhere that the config names. */
export const keptAtSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("in-the-folder"),
    file: inStoreSchema,
    /** What it may keep beside that, to be moved aside before a backup is put back: SQLite's `-wal` and `-shm`. */
    beside: z.array(inStoreSchema),
  }),
  z.strictObject({ is: z.literal("at-a-root"), root: filePathSchema }),
]);

/**
 * **Each store of a folder, by itself, with what it can do,** so that whoever goes over them one by one asks that, and never which it is (software principle 21, devalbo, 2026-12-29T20:39:42.939Z).
 * `adapters` gives them, in the order they're said: those the config names, and any other that's found there. The stores together aren't one of these, since each has its own answers.
 */
export interface StoreOfFolder<
  S extends FactSchemas<S>,
  Opens extends FactStore<S>,
  For extends Agent | null,
> {
  /** To be shown, and never decided by. */
  readonly store: HeldStore;
  readonly keptAt: Inferred<typeof keptAtSchema>;
  /** `its-author`: each author has a database of their own, so what's said of it brought up is whose were opened. `anybody`: it's the migrations added. */
  readonly copiedBy: Inferred<typeof copiedBySchema>;
  readonly keeping: StoreKeeping<S, Opens, For>;
  /** Null for one that's never backed up, as git has its history. Evolu's copies the relay's folder too. */
  readonly backup: (CopiesItself & { readonly holds: Inferred<typeof backupHoldsSchema> }) | null;
  /** Null for one that keeps no list of its migrations: its version is the config's word alone. */
  readonly list: KeepsItsList | null;
  /** Null for one that keeps no pages: made again after a rewrite, and left under a hold as an import fills it. */
  readonly pages: KeepsPages | null;
}
