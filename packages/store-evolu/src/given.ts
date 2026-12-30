import type {
  AlarmClock,
  Running,
  DalboFacts,
  FactSchemas,
  LockWait,
  Agent,
  durationMsSchema,
  RelayAddress,
} from "dalbo-facts";
import type { z } from "zod";
import type {
  CopiesItself,
  KeptWhole,
  SaysWhatItCantTake,
  StoreKeeping,
} from "dalbo-store-interface";
import type { EvoluDatabase } from "./evoluLook.ts";
import type { EvoluFolder } from "#src/node/files.ts";

/** The Evolu store's part of slice-033's contract: what it's given. */

/** How long it waits for the relay, as written, before its schema has read it. */
type SyncWaitMs = z.input<typeof durationMsSchema>;

export interface EvoluStoreOptions {
  /** The store's folder: each author's database, their secrets and the group's. */
  readonly folder: EvoluFolder;
  readonly author: Agent;
  /** The relay to sync through: `DALBO_RELAY`, but for tests. */
  readonly relay: RelayAddress;
  readonly syncWaitMs?: SyncWaitMs;
}

/** `openEvoluStore`'s options: `running` and `clock` as in `FactsGiven`. */
export interface EvoluStoreGiven extends EvoluStoreOptions {
  readonly clock: AlarmClock;
  readonly running: Running;
}

/** What an Evolu store is looked after with: the relay it syncs through, which processes run, what times it, and its wait. */
export interface EvoluLookedAfter extends Omit<EvoluStoreGiven, "folder" | "author"> {
  /** How long a copy waits for each database to hold still, all of them together. */
  readonly lockWait: LockWait;
}
/** The same, where no relay is reached. */
export type EvoluCopiedBy = Pick<EvoluLookedAfter, "running" | "clock" | "lockWait">;

/** What's asked of any store, opened for an author and never for nobody, and a copy of itself. */
export interface EvoluKeeping<S extends FactSchemas<S>>
  extends
    StoreKeeping<S, EvoluDatabase<S>, Agent>,
    CopiesItself,
    KeptWhole,
    SaysWhatItCantTake<S> {}

/** The same, but opening it: what needs no relay. */
export type EvoluUnsynced<S extends FactSchemas<S>> = Omit<EvoluKeeping<S>, "opened">;

/** The other authors' databases, looked for at each list; given to `everyEvoluStore` in place of `others`. */
export interface OtherAuthors<S extends FactSchemas<S> = DalboFacts> {
  /** Each author, but the runner, whose database is in the folder now. */
  readonly now: () => Promise<readonly Agent[]>;
  /** That author's database, opened to read: asked once an author, again only if it failed to open. */
  readonly opened: (author: Agent) => Promise<EvoluDatabase<S>>;
}
