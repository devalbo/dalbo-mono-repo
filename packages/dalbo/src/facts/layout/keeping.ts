import type { Agent, DalboFacts, FactStore, StoreFolder } from "dalbo-facts";
import type {
  CopiesItself,
  KeepsItsList,
  KeepsPages,
  ListHeldStore,
  StoreKeeping,
  WriteUndoingStore,
} from "dalbo-store-interface";

/** The stores `adapters` gives the rest of dalbo to look after, by what's asked of each (slice-062b). */

/** One that keeps its own list of migrations, copies itself for a backup, holds a write open while another store is written, and is opened for nobody too: the pair's and the trio's. */
export interface ListKeeping
  extends
    StoreKeeping<DalboFacts, ListHeldStore<DalboFacts>, Agent | null>,
    KeepsItsList,
    CopiesItself {}

/** The store that keeps its pages beside its facts, as it's opened: a write of its can be undone. The JSON store's (slice-062c). */
export interface PagesStore extends WriteUndoingStore<DalboFacts>, KeepsPages {}
/** The same store, looked after. */
export type PagesKeeping = StoreKeeping<DalboFacts, PagesStore, Agent>;

/** The same, in whichever folder: one being filled, or a backup. */
export type ListKeepingIn = (folder: StoreFolder) => ListKeeping;

/** One whose rows are each in their author's own part of it, all that's asked of it but to open it: Evolu's. */
export type AuthorsKeeping = Omit<
  StoreKeeping<DalboFacts, FactStore<DalboFacts>, Agent>,
  "opened"
> &
  CopiesItself;

/** What an older dalbo's rows are read from, and written again in: any store. */
export type RewritesRows = Pick<AuthorsKeeping, "rowsAsWritten" | "broughtUp" | "rewritten">;

/** A store read as it was written, and never changed: version 1's. */
export type ReadsRows = Pick<AuthorsKeeping, "rowsAsWritten">;

/** Evolu's store in whichever folder: today's, the same with the tables an older dalbo had, which `facts migrate` alone is given, and version 1's. */
export interface EvoluKeepings {
  readonly evoluIn: (folder: StoreFolder) => AuthorsKeeping;
  readonly olderEvoluIn: (folder: StoreFolder) => RewritesRows;
  readonly versionOneIn: (folder: StoreFolder) => ReadsRows;
}

/** A folder of a store's copied whole into another's, where it's there: the relay's. */
export type CopiesInto = (folder: StoreFolder, to: StoreFolder) => Promise<void>;
