import type { HeldStore } from "dalbo-facts";
import { lengthsOf } from "./files.ts";
import type { Killed } from "./laterSlots.ts";
import type { Over } from "#tests/helpers/owed/running/another.ts";
import type { Told } from "#tests/helpers/owed/running/told.ts";
import type { OnDisk } from "./storage.ts";

/** Stores whose writer is killed as it writes three slices (slice-062d, Design 8). */

export const THREE = ["one", "two", "three"];
export const WRITES: Told = { does: "write", of: THREE };
/** So many are tried for one that's killed partway. */
const MOST = 20;
/** Tried till one is cut short, which is given back; thrown where none was, since a scenario would pass having tried nothing. */
export const tillCutShort = async <T>(
  tries: () => Promise<{ readonly over: Over; readonly tried: T }>,
): Promise<T> => {
  for (const next of Array.from({ length: MOST }, () => tries)) {
    const { over, tried } = await next();
    if (over === "cut short") return tried;
  }
  throw new Error(`of ${String(MOST)} tried, none was killed before it ended`);
};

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

/** One killed with some of its write on the disk and no word yet that it's done. */
export const caught = async (unmade: () => OnDisk, store: HeldStore): Promise<Killed> => {
  const disk = await tillCutShort(async () => {
    const tried = unmade();
    await tried.makes();
    const another = await tried.another();
    const before = lengthsOf(tried.top, store);
    const over = await another.killedOnce(WRITES, () => lengthsOf(tried.top, store) !== before);
    return { over, tried };
  });
  return { disk, when: "once it was seen", lists: [] };
};
