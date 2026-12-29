import type { Agent, DalboFacts, FactStore, StoreFolder } from "dalbo-facts";
import type { KeepsItsList, ListHeldStore, StoreKeeping } from "dalbo-store-interface";

/** The stores `adapters` gives the rest of dalbo to look after, by what's asked of each (slice-062b). */

/** One that keeps its own list of migrations, holds a write open while another store is written, and is opened for nobody too: the pair's and the trio's. */
export interface ListKeeping
  extends StoreKeeping<DalboFacts, ListHeldStore<DalboFacts>, Agent | null>, KeepsItsList {}

/** The same, in whichever folder: one being filled, or a backup. */
export type ListKeepingIn = (folder: StoreFolder) => ListKeeping;

/** One whose rows are each in their author's own part of it, all that's asked of it but to open it: Evolu's. */
export type AuthorsKeeping = Omit<StoreKeeping<DalboFacts, FactStore<DalboFacts>, Agent>, "opened">;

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
