import { defaultBranded, type Inferred } from "dalbo-brands";
import type {
  Agent,
  AskedById,
  FactId,
  FactOf,
  FactSchemas,
  FactStore,
  HeldStore,
  KeptOf,
  LockHold,
  Readings,
  Written,
} from "dalbo-facts";
import { z } from "zod";
import { pagePathSchema } from "./pagesOfRows.contract.ts";
import type { SaysOfItself } from "./storeSays.contract.ts";

/**
 * What only some stores can do, beside `StoreKeeping`. By cl-albo1, 2026-12-28, for slice-062c. In `packages/store-interface/src/`. The JSON store gives all of
 * it today. `dalbo` asks for the one it needs, so a store that can't do it doesn't compile there.
 */

/** Asked under each hold, before a store looks at what a stopped write left: it throws where an open would be refused now, and what asked lets that through. Moved as it is. */
export type StillCurrent = () => Promise<void>;

/** A write that's done, and what undoes it under the same hold: for when another store refuses the same facts. */
export interface UndoableWrite extends Written {
  /** Rejects where it fails: the store may then hold the facts, and puts itself right at its next open. */
  readonly undo: () => Promise<void>;
}
/** A store whose write can be taken back once it's done. `WriteHoldingStore` is the other way: a write held open. The trio asks for one of each. */
export interface WriteUndoingStore<S extends FactSchemas<S>>
  extends FactStore<S>, Readings<S>, AskedById<S>, SaysOfItself, SaysWhatItNeverTakes<S> {
  readonly writeHeld: (facts: readonly FactOf<S>[], hold: LockHold) => Promise<UndoableWrite>;
  readonly keepHeld: (rows: readonly KeptOf<S>[], hold: LockHold) => Promise<UndoableWrite>;
  /** `body` under the lock of the store's folder: the hold it was opened with, the running `exclusive`'s, or one taken for it. **Taken before a store that holds its write open is asked to write,** or two writers could each wait for the other. */
  readonly locking: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
}
/** A store's own write that failed, and so did its own undo of it: the store may hold the facts after its next open. The JSON store's is a journal it couldn't take back. */
export interface StoreUndoFailed extends Error {
  readonly name: "StoreUndoFailedError";
  readonly store: HeldStore;
}

/** What `pages render` found of a page: written, right already, or, where it only looked, missing or stale. */
export const pageFoundSchema = z.enum(["written", "current", "missing", "stale"]);
export const pagesFoundSchema = z.strictObject({
  pages: z.array(z.strictObject({ page: pagePathSchema, found: pageFoundSchema })),
  /** Whether the message pages were rendered, or are off. */
  messagePages: z.boolean(),
});
export type PagesFound = Inferred<typeof pagesFoundSchema>;
/** What came of the pages a write left. Nothing refuses the write for them: it's said, and the next write that has a page does them. */
export const pagesCameToSchema = z.enum(["written", "seen-to-by-another", "left-for-the-next"]);
export type PagesCameTo = Inferred<typeof pagesCameToSchema>;

/** A file from the root the store keeps its files in, as `store/days/2026-12-28.log.jsonl`. */
export const pathFromRootSchema = defaultBranded(
  "PathFromRoot",
  z.string().regex(/^[^/]/u, "from the store's root, so with no slash first"),
).schema();
/** What a file under its root is to it. `a-log`: facts, to be committed. `its-working-file`: never committed, as its journal or a page half written. `neither`: a page, or anybody's. */
export const fileIsSchema = z.enum(["a-log", "its-working-file", "neither"]);
export type FileIs = Inferred<typeof fileIsSchema>;

/** What a checkpoint stages by, under both locks. */
export interface PagesStaged {
  readonly pages: readonly Inferred<typeof pagePathSchema>[];
  /** Those of `pages` with a file there kept by hand, which dalbo never writes, so never stages of itself. */
  readonly keptAmong: (pages: PagesStaged["pages"]) => Promise<PagesStaged["pages"]>;
}

/**
 * A store that keeps `PagesOfRows` as files beside its facts, right after each write. Which pages there are, what each says, and the words said where one can't be written are given to
 * it as it's made. Its locks, and catching up after a write that was stopped, are its own.
 */
export interface KeepsPages {
  /** Every page it holds made again, or with `check` only looked at, its lock let go between turns. */
  readonly everyPage: (check: boolean) => Promise<PagesFound>;
  /** The pages of whatever a write left under a hold it was given: for whoever took that hold, once it has let go. */
  readonly pagesLeft: () => Promise<PagesCameTo>;
  /** `body` with the facts and the pages still, once what writes have left is on its pages: what a checkpoint stages under. */
  readonly staging: <R>(body: (staged: PagesStaged) => Promise<R>) => Promise<R>;
  /** By its name alone: it opens nothing. */
  readonly fileIs: (path: Inferred<typeof pathFromRootSchema>) => FileIs;
}

/** A row about to be written: its id, which an error names it by, and whose it is, or nobody's. */
export interface RowToTake<S extends FactSchemas<S>> {
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fact: FactOf<S>;
}
/** Asked of each store before a write is noted: what it would refuse for good, whoever asked and whenever. The error it would throw; null where it would take them all. Evolu refuses a row over its size. */
export interface SaysWhatItNeverTakes<S extends FactSchemas<S>> {
  readonly neverTakes: (rows: readonly RowToTake<S>[]) => Error | null;
}
