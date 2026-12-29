import type { Agent, DalboFacts, StoreFolder } from "dalbo-facts";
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
