import type { ShownWords } from "dalbo-brands";
import type { Agent, DalboFacts, FactStore, HeldStore, OldRow, StoreFolder } from "dalbo-facts";
import type {
  CopiesItself,
  KeepsItsList,
  KeepsPages,
  ListHeldStore,
  ParityGap,
  SaysWhatItCantTake,
  StoreKeeping,
  WriteUndoingStore,
} from "dalbo-store-interface";

/** The stores `adapters` gives the rest of dalbo to look after, by what's asked of each (slice-062b). */

/** One that keeps its own list of migrations, copies itself for a backup, holds a write open while another store is written, and is opened for nobody too: the pair's and the trio's. */
export interface ListKeeping
  extends
    StoreKeeping<DalboFacts, ListHeldStore<DalboFacts>, Agent | null>,
    KeepsItsList,
    CopiesItself,
    SaysWhatItCantTake<DalboFacts> {}

/** The store that keeps its pages beside its facts, as it's opened: a write of its can be undone. The JSON store's (slice-062c). */
export interface PagesStore extends WriteUndoingStore<DalboFacts>, KeepsPages {}
/** The same store, looked after. */
export interface PagesKeeping
  extends StoreKeeping<DalboFacts, PagesStore, Agent>, SaysWhatItCantTake<DalboFacts> {}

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

/** What a run of `facts migrate` over every store asks of each (slice-062h, Design 3). */
export interface MigratesRows
  extends RewritesRows, Pick<AuthorsKeeping, "isThere">, SaysWhatItCantTake<DalboFacts> {}

/** What's said of one store: what its bringing up is called, and what it was that's gone where it's lost. */
export interface StoreWords {
  readonly bringingUp: ShownWords;
  readonly was: "file" | "folder";
}

/** One store of a folder that's brought up, whatever its version. */
export interface StoreToMigrate extends Pick<ParityGap, "copiedBy"> {
  /** To be shown, and never decided by. */
  readonly store: HeldStore;
  readonly words: StoreWords;
  readonly keeping: Pick<MigratesRows, "isThere" | "broughtUp" | "rewritten" | "cantTake">;
  /** Each row as its writer had it, checked: one that's no row of its kind is thrown, named by its line where it has one. */
  readonly rowsFound: () => Promise<readonly OldRow[]>;
}

/** A store read as it was written, and never changed. */
export type ReadsRows = Pick<AuthorsKeeping, "rowsAsWritten">;

/** Evolu's store in whichever folder: today's, and the same with the tables an older dalbo had, which `facts migrate` alone is given. */
export interface EvoluKeepings {
  readonly evoluIn: (folder: StoreFolder) => AuthorsKeeping;
  readonly olderEvoluIn: (folder: StoreFolder) => MigratesRows;
}

/** A folder of a store's copied whole into another's, where it's there: the relay's. */
export type CopiesInto = (folder: StoreFolder, to: StoreFolder) => Promise<void>;
