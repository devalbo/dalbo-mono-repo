import { type Inferred, shownWordsSchema } from "dalbo-brands";
import { type Agent, agentSchema, heldStoreSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-062e: what an opened store says of itself, so that no command asks which store it has. By cl-albo1, 2026-12-29. In `packages/store-interface/src/`.
 *
 * A store's name goes through a command to be printed or put in a report, and is never compared with one: `store-named` (Design 6) holds that.
 * `inStoreSchema`, `whereSchema` and `keptInSchema` move here as they are from `dalbo`'s `recording/trouble/storeFault.contract.ts`, which then takes them from here.
 */

/**
 * A store by its name, as a command is given it: to be shown or put in a report, **and never decided by** (devalbo, 2026-12-29, about 16:19 UTC: "we need to detect
 * misuse in future logic like VCS interface"). An object, so that the compiler refuses `=== "sqlite"`, a `switch`, `includes` and a table looked up by it, as slice-066's `systemNameSchema` does.
 */
export const storeNamedSchema = z.strictObject({ shown: heldStoreSchema });
export type StoreNamed = Inferred<typeof storeNamedSchema>;
/** Those in both lists, by `shown`: two read apart are never `===`, and that compiles. In `store-interface`, and the one way two are compared. */
export type NamedInBoth = (
  some: readonly StoreNamed[],
  others: readonly StoreNamed[],
) => readonly StoreNamed[];

/** A file by its place in the store's folder: not a path of the computer's, nor one that goes up, nor an author's Evolu file, which has their id in its name. */
export const inStoreSchema = shownWordsSchema.refine(
  (file) =>
    !/^(?:[\\/~]|[A-Za-z]:)/u.test(file) &&
    !file.split(/[\\/]/u).includes("..") &&
    !/dalbo-db-[^\\/]+-[\w-]{22}\.db/u.test(file),
  { error: "a file is said by its place in the store's folder, with no Evolu id in it" },
);
/** Whose database it was, or which file. */
export const whereSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("database"), of: agentSchema.nullable(), making: z.boolean() }),
  z.strictObject({ is: z.literal("secret"), of: agentSchema.nullable() }),
  z.strictObject({ is: z.literal("evolu-folder") }),
  z.strictObject({ is: z.literal("file"), file: inStoreSchema }),
]);
export type Where = Inferred<typeof whereSchema>;
/** Whether a store has what was being written. `perhaps`: its undo failed, so it can't be told till it's next opened. */
export const keptInSchema = z.enum(["kept", "not-kept", "perhaps"]);

/**
 * What's to be done about a write that failed. The store says which; the command puts its own words to it, and the command to type, which no store knows.
 * `next-write-finishes`' `since` is the store's words for it: "it's kept, and the next write puts it in sqlite too: don't run it again" (slice-062g, Design 9).
 */
export const afterFailureSchema = z.discriminatedUnion("is", [
  /** Nothing has it: run it again. */
  z.strictObject({ is: z.literal("run-again") }),
  /** Some store has it, or may, and its note is there: running it again would make another. */
  z.strictObject({ is: z.literal("next-write-finishes"), since: shownWordsSchema }),
  /** The one store there is may have it: look before running it again. */
  z.strictObject({ is: z.literal("look-first") }),
]);
export type AfterFailure = Inferred<typeof afterFailureSchema>;

/** A write that failed, as the store it was given to says it. */
export const writeFailedSchema = z
  .strictObject({
    /** Which refused it. More than one where it can't be told, and then `where` is null. */
    stores: z.array(storeNamedSchema).min(1),
    where: whereSchema.nullable(),
    /** Every store it was for, each once, and whether it has it. */
    left: z.array(z.strictObject({ store: storeNamedSchema, has: keptInSchema })).min(1),
    after: afterFailureSchema,
  })
  .refine(({ stores, where }) => stores.length === 1 || where === null, {
    error: "where it was is one store's to say",
  })
  .refine(({ left }) => new Set(left.map(({ store }) => store.shown)).size === left.length, {
    error: "a store is there twice",
  })
  .refine(
    ({ left, after }) => after.is !== "run-again" || left.every(({ has }) => has === "not-kept"),
    {
      error: "a write that something has isn't run again",
    },
  );
export type WriteFailed = Inferred<typeof writeFailedSchema>;

/** What a store says of its own writes: it knows of no other store. */
export const ownWritesSchema = z.strictObject({
  /** The stores it goes into, in the order they're said: one, or each of the stores together. */
  stores: z.array(storeNamedSchema).min(1),
  /** Whether pages are kept beside what's written, so a message's page can be named. */
  pages: z.boolean(),
});
export type OwnWrites = Inferred<typeof ownWritesSchema>;
/** How far a write goes, as a command is told: what the store says, and what its opener adds from the workspace's config. */
export const writesToSchema = ownWritesSchema
  .extend({
    /** The workspace's other stores, which it doesn't reach: none but for one opened alone out of several. A waiting run's row is kept till no store it lacks is left. */
    lacks: z.array(storeNamedSchema),
  })
  .refine(
    ({ stores, lacks }) =>
      !lacks.some((lacked) => stores.some(({ shown }) => shown === lacked.shown)),
    {
      error: "a store it goes into isn't one it lacks",
    },
  );
export type WritesTo = Inferred<typeof writesToSchema>;

/** What every opened store says: SQLite, Evolu, the JSON store, and the stores together, which asks each of its own. */
export interface SaysOfItself {
  readonly writesTo: OwnWrites;
  /**
   * What came of a write of `me`'s that threw, and wasn't kept: a store that failed as it closed, its write in, isn't asked. It reads nothing, and may be asked once the store is closed.
   * `ConfigInvalid` is the workspace's, and is never put to it. For a word off the repo's list and a refused label: every store, `where` null, `run-again`.
   */
  readonly writeFailed: (thrown: Error, me: Agent) => WriteFailed;
}

/** Where a store refused, by what it threw: its half of `writeFailed`, given by each store's package as a function too, for `facts copy`, which can fail at a store that isn't open. Null: it can't be told. */
export type FailedWhere = (thrown: Error, me: Agent) => Where | null;

/** Who can copy over a fact that one store lacks: anybody, or its author alone. On each gap the stores together find. */
export const copiedBySchema = z.enum(["anybody", "its-author"]);
