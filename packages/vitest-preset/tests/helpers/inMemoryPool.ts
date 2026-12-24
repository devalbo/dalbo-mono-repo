import type { PoolClaim } from "../../src/pool/workerPool.contract.ts";
import type { PoolFiles, Slot, SlotPath } from "../../src/pool/workerPool.ts";

const at = (folder: SlotPath, slot: Slot) => `${folder}/${slot}`;

/** What another suite does to the pool: takes a slot, gives one back, or gives them all back. */
export interface OtherSuite {
  readonly held: ReadonlyMap<ReturnType<typeof at>, PoolClaim>;
  readonly take: (folder: SlotPath, slot: Slot, claim: PoolClaim) => void;
  readonly free: (folder: SlotPath, slot: Slot) => void;
  readonly freeAll: () => void;
}

/** A pool kept in memory, its clock moved by pauses alone; `each` is run before a pause, given how many went before it. */
export const inMemoryPool = (each?: (paused: Slot, other: OtherSuite) => void) => {
  const held = new Map<ReturnType<typeof at>, PoolClaim>();
  const pauses: Slot[] = [];
  let now = 1000;
  const other: OtherSuite = {
    held,
    take: (folder, slot, claim) => {
      held.set(at(folder, slot), claim);
    },
    free: (folder, slot) => {
      held.delete(at(folder, slot));
    },
    freeAll: () => {
      held.clear();
    },
  };
  const files: PoolFiles = {
    claim: (folder, slot, claim) => {
      if (held.has(at(folder, slot))) return false;
      other.take(folder, slot, claim);
      return true;
    },
    holder: (folder, slot) => held.get(at(folder, slot)),
    giveBack: (folder, slot, claim) => {
      if (held.get(at(folder, slot)) === claim) other.free(folder, slot);
    },
    now: () => now,
    pause: (wait) => {
      each?.(pauses.length, other);
      pauses.push(wait);
      now += wait;
    },
  };
  return { files, held: other.held, pauses, take: other.take };
};
