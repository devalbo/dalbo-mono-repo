import type { HeldStore, JsonRoot } from "dalbo-facts";
import type { JudgedStore } from "./version.ts";

/** What making a store's files gives whoever asked for it: `adapters/opening/make.ts` does it. */

/** A lost store being filled apart, and how it's put in its place once it's closed. */
export interface Filling {
  readonly store: JudgedStore;
  readonly done: () => Promise<void>;
}

/** A store that's kept in the repo's records, there now: its root, and whether this made it. */
export interface JsonMade {
  readonly root: JsonRoot;
  readonly made: boolean;
}
/** The same, by which it is, to be said. */
export interface RecordsMade extends JsonMade {
  readonly store: HeldStore;
}

/** A store being built by `facts import`, and how it's put in place, or dropped. */
export interface Importing {
  readonly store: JudgedStore;
  /** Each store built moved into the folder, then the folder it was built in deleted. */
  readonly done: () => Promise<void>;
  /** The folder it was built in deleted, and nothing put in place. */
  readonly drop: () => Promise<void>;
}
