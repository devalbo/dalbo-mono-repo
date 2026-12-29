import type { Agent, DalboFacts, StoreFolder } from "dalbo-facts";
import type { KeepsItsList, ListHeldStore, StoreKeeping } from "dalbo-store-interface";

/** The stores `adapters` gives the rest of dalbo to look after, by what's asked of each (slice-062b). */

/** One that keeps its own list of migrations, holds a write open while another store is written, and is opened for nobody too: the pair's and the trio's. */
export interface ListKeeping
  extends StoreKeeping<DalboFacts, ListHeldStore<DalboFacts>, Agent | null>, KeepsItsList {}

/** The same, in whichever folder: one being filled, or a backup. */
export type ListKeepingIn = (folder: StoreFolder) => ListKeeping;
