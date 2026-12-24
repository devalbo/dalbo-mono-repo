import type { PoolClaim } from "../../src/pool/workerPool.contract.ts";
import type { PoolFiles, Slot, SlotPath } from "../../src/pool/workerPool.ts";

const at = (folder: SlotPath, slot: Slot) => `${folder}/${slot}`;

/** A pool kept in memory, its clock moved by pauses alone; `each` is run before a pause, given how many went before it. */
export const inMemoryPool = (each?: (paused: Slot, held: Map<unknown, PoolClaim>) => void) => {
  const held = new Map<unknown, PoolClaim>();
  const pauses: Slot[] = [];
  let now = 1000;
  const files: PoolFiles = {
    claim: (folder, slot, claim) => {
      if (held.has(at(folder, slot))) return false;
      held.set(at(folder, slot), claim);
      return true;
    },
    holder: (folder, slot) => held.get(at(folder, slot)),
    giveBack: (folder, slot, claim) => {
      if (held.get(at(folder, slot)) === claim) held.delete(at(folder, slot));
    },
    now: () => now,
    pause: (wait) => {
      each?.(pauses.length, held);
      pauses.push(wait);
      now += wait;
    },
  };
  return { files, held, pauses };
};
