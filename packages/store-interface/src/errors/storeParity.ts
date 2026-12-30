import type { Inferred } from "dalbo-brands";
import type { Agent, FactId, FactSchema, FactTypeName, HeldStore } from "dalbo-facts";
import type { NoteName } from "#src/saying/stoppedWrite.contract.ts";
import type { copiedBySchema, OwnWrites } from "#src/storeSays.contract.ts";

/** What's thrown where stores that should hold the same facts don't, and each fact that one lacks (slice-003a3, Design 11). */

/** A fact as one of the stores holds it: which, and under whose name. */
interface HeldAs {
  readonly store: HeldStore;
  readonly author: Agent | null;
}

/** A row's fields, as a store gave them. */
type Stored = Inferred<FactSchema>;

/**
 * A fact one store holds and another doesn't: its type, id and author, its fields as stored, and
 * where it isn't. One missing from two stores is two gaps.
 */
export interface ParityGap {
  readonly type: FactTypeName;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fact: Stored;
  /** Where it's missing; `neither` when two stores hold it under different authors. */
  readonly missingFrom: HeldStore | "neither";
  /** Who can copy it over: an author's own database takes no other's rows (slice-062e). */
  readonly copiedBy: Inferred<typeof copiedBySchema>;
  /** When `neither`: the two stores, each with whose it says the fact is. */
  readonly heldAs?: readonly [HeldAs, HeldAs];
}

/** The stores don't hold the same facts: thrown by a list, every gap named (slice-002a2, Design 1). */
export class StoreParityError extends Error {
  readonly gaps: readonly ParityGap[];
  /** Every store that was compared, in the order they're said. */
  readonly compared: OwnWrites["stores"];
  /** Each note of a write that couldn't be read: a gap may be that write's (slice-062g, Design 9). */
  readonly unreadable: readonly NoteName[];

  constructor(
    gaps: readonly ParityGap[],
    compared: OwnWrites["stores"],
    unreadable: readonly NoteName[],
  ) {
    super(`the stores differ: ${String(gaps.length)} facts held by one and not another`);
    this.name = "StoreParityError";
    this.gaps = gaps;
    this.compared = compared;
    this.unreadable = unreadable;
  }
}
