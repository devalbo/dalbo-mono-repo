import type { HolderNaming, StoreFolder } from "dalbo-facts";
import type { KilledLog } from "./killed.contract.ts";

/** Each lock's note, looked at by whoever has just had the lock, before their own is written over it (slice-062g, Design 10). */

/** The log of a store folder. */
export type KilledIn = (folder: StoreFolder) => KilledLog;

const nothingKept = (): Promise<void> => Promise.resolve();

/** None kept, as with a test's store. */
export const keepsNoLog: KilledIn = () => ({ found: nothingKept, settled: nothingKept });

export const lookedFirst = (naming: HolderNaming, killedIn: KilledIn): HolderNaming => ({
  ...naming,
  notesIn: (folder) => {
    const notes = naming.notesIn(folder);
    const log = killedIn(folder);
    return {
      ...notes,
      had: async (lock, holder) => {
        await log.found(lock);
        await notes.had(lock, holder);
      },
    };
  },
});
