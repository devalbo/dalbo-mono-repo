import { existsSync, statSync } from "node:fs";
import { filesIn, isLocked, isProcess, type LifeFile } from "#src/node/life.ts";
import type { Places } from "#src/node/places.ts";
import { LOOKS_TILL_ABANDONED } from "#src/sharedDalboFolder.contract.ts";
import type { LivingId, Moment } from "#src/sharedRecord.contract.ts";
import type { StillRunning } from "./reset.contract.ts";

/**
 * Who's running, by the locked files alone and by nothing in the record (slice-031h6, Design 3). All of it is synchronous, since it's asked
 * again between two of SQLite's pages. **One that can't be looked at is running,** for as long as there's a process of its number.
 */

export interface SeenRunning extends Pick<StillRunning, "pid" | "quietForSeconds" | "stuck"> {
  readonly id: LivingId;
}

type Lock = "held" | "nobody's" | "not-told";
const lockOf = ({ file, pid }: LifeFile): Lock => {
  try {
    return isLocked(file) ? "held" : "nobody's";
  } catch {
    // One that's gone since the folder was read, or whose process has, is nobody's.
    return existsSync(file) && isProcess(pid) ? "not-told" : "nobody's";
  }
};

const quietFor = ({ file }: LifeFile, now: Moment) => {
  const its = statSync(file, { throwIfNoEntry: false });
  return its === undefined
    ? 0
    : Math.max(0, Math.floor((Date.parse(now) - its.mtime.getTime()) / 1000));
};

export const seenRunning = (
  { running }: Pick<Places, "running">,
  now: Moment,
): readonly SeenRunning[] =>
  existsSync(running)
    ? filesIn(running).flatMap((each): readonly SeenRunning[] => {
        const { id, pid } = each;
        const lock = lockOf(each);
        if (lock === "nobody's") return [];
        if (lock === "not-told") return [{ id, pid, quietForSeconds: null, stuck: null }];
        const quietForSeconds = quietFor(each, now);
        // `workers:tidy` counts two minutes of looks, one a second. Here there's one look, and the file's own time.
        return [{ id, pid, quietForSeconds, stuck: quietForSeconds >= LOOKS_TILL_ABANDONED }];
      })
    : [];
