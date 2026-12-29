import type { HeldStore } from "dalbo-facts";
import { lengthsOf } from "./files.ts";
import type { Killed } from "./laterSlots.ts";
import type { Told } from "#tests/helpers/owed/running/told.ts";
import type { OnDisk } from "./storage.ts";

/** Stores whose writer is killed as it writes three slices (slice-062d, Design 8). */

export const THREE = ["one", "two", "three"];
export const WRITES: Told = { does: "write", of: THREE };
/** So many stores are tried for one caught between its first byte and its end. */
const MOST = 20;

type Kills = (disk: OnDisk) => Promise<void>;
export const stoppedBy = async (
  disk: OnDisk,
  when: Killed["when"],
  kills: Kills,
): Promise<Killed> => {
  await disk.makes();
  await kills(disk);
  return { disk, when, lists: [] };
};

/** One killed with some of its write on the disk and no word yet that it's done; thrown where none was caught. */
export const caught = async (unmade: () => OnDisk, store: HeldStore): Promise<Killed> => {
  for (const next of Array.from({ length: MOST }, () => unmade)) {
    const disk = next();
    await disk.makes();
    const another = await disk.another();
    const before = lengthsOf(disk.top, store);
    const over = await another.killedOnce(WRITES, () => lengthsOf(disk.top, store) !== before);
    if (over === "cut short") return { disk, when: "once it was seen", lists: [] };
  }
  throw new Error(`of ${String(MOST)} writes, none was killed before it ended`);
};
