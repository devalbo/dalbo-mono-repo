import type { AlarmClock, Running, DalboFacts, Agent } from "dalbo-facts";
import type { EvoluDatabase } from "./evoluLook.ts";
import type { EvoluStoreOptions } from "./evoluStore.ts";

/** The Evolu store's part of slice-033's contract: what it's given. */

/** `openEvoluStore`'s options: `running` and `clock` as in `FactsGiven`. */
export interface EvoluStoreGiven extends EvoluStoreOptions {
  readonly clock: AlarmClock;
  readonly running: Running;
}

/** The other authors' databases, looked for at each list; given to `everyEvoluStore` in place of `others`. */
export interface OtherAuthors {
  /** Each author, but the runner, whose database is in the folder now. */
  readonly now: () => Promise<readonly Agent[]>;
  /** That author's database, opened to read: asked once an author, again only if it failed to open. */
  readonly opened: (author: Agent) => Promise<EvoluDatabase<DalboFacts>>;
}
