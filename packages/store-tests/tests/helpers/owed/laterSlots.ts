import type { ListFound, RowAsWritten } from "dalbo-store-interface";
import type { Files } from "./files.ts";
import type { Many } from "#tests/helpers/owed/running/told.ts";
import { type Slot, slot } from "./slots.ts";
import type { OnDisk } from "./storage.ts";
import type { Try } from "./tries.ts";
import type { StepWord } from "./words.ts";

/** What the scenarios of stores that were stopped, copied, or an older dalbo's have besides (slice-062d). */

type Lasted = ReturnType<typeof performance.now>;
/** A store, when its writer was killed, and what it lists since. */
export interface Killed {
  readonly disk: OnDisk;
  readonly when: "before it began" | "once it was seen" | "once it was told" | "by time";
  readonly lists: readonly StepWord[];
}
/** The rows of two readings, or of two stores, as they were written. */
export interface AsWritten {
  readonly first: readonly RowAsWritten[];
  readonly second: readonly RowAsWritten[];
}
/** Which migrations each of two stores has had. */
interface TwoLists {
  readonly first: ListFound;
  readonly second: ListFound;
}
/** Whether a store was there in each of two folders. */
interface AreThere {
  readonly first: boolean;
  readonly second: boolean;
}
export interface LaterSlots {
  /** Other folders there are, and whether a store was there in each of two. */
  readonly other: Slot<OnDisk>;
  readonly tried: Slot<readonly OnDisk[]>;
  /** Which tries this scenario does, each on a store of its own. */
  readonly tries: Slot<readonly Try[]>;
  readonly there: Slot<AreThere>;
  /** Stores whose writers were killed, by when. */
  readonly killed: Slot<readonly Killed[]>;
  /** So many writes another had done as something began, the names a store lists, and what I was told. */
  readonly before: Slot<Many>;
  readonly names: Slot<readonly StepWord[]>;
  readonly said: Slot<readonly StepWord[]>;
  readonly asWritten: Slot<AsWritten>;
  /** Which migrations each of two stores has had. */
  readonly lists: Slot<TwoLists>;
  /** What a step let begin, and another step ends. */
  readonly letGo: Slot<() => Promise<void>>;
  /** Each file of a store as it was at a step, by its path. */
  readonly files: Slot<Files>;
  /** How long a whole write took another, in ms. */
  readonly lasted: Slot<Lasted>;
}

export const laterSlots = (): LaterSlots => ({
  other: slot<OnDisk>("another folder"),
  tried: slot<readonly OnDisk[]>("stores made by two at once"),
  tries: slot<readonly Try[]>("which tries these are"),
  there: slot<AreThere>("whether a store is there"),
  killed: slot<readonly Killed[]>("stores whose writers were killed"),
  before: slot<Many>("how much was written before"),
  names: slot<readonly StepWord[]>("names listed"),
  said: slot<readonly StepWord[]>("what a write said"),
  asWritten: slot<AsWritten>("rows as they were written"),
  lists: slot<TwoLists>("two lists of migrations"),
  letGo: slot<() => Promise<void>>("something held open"),
  files: slot<Files>("a store's files"),
  lasted: slot<Lasted>("how long a write took"),
});
