import { availableParallelism, homedir } from "node:os";
import type { ChecksNotSeen, ChecksNow, LookAtChecks } from "#src/checksNow.contract.ts";
import { partedNow } from "#src/decide/checksNow.ts";
import { type FolderPath, folderPathSchema, type Places, placesIn } from "#src/node/places.ts";
import { openedToRead } from "#src/node/sqlite.ts";
import { locksHeld } from "./locksHeld.ts";
import { closedToThis, everIn, openIn, type OpenRecord } from "./rowsRead.ts";
import { tried, triedThere } from "./tried.ts";
import { workersSet } from "./workersSet.ts";

/**
 * What's running on this computer, for a command that runs no suite (slice-046f1, Design 1): the record opened to read alone, and each lock
 * shared for a moment. It makes nothing, and what it can't read is an answer too.
 */

const seenIn = (record: OpenRecord, places: Places): ChecksNow | ChecksNotSeen => {
  const before = openIn(record, places);
  if (before.is !== "read") return before;
  const held = locksHeld(places, before.read);
  if (held.is !== "read") return held;
  const after = openIn(record, places);
  if (after.is !== "read") return after;
  const everRun = everIn(record, places);
  if (everRun.is !== "read") return everRun;
  const workersInAll = workersSet(places, availableParallelism());
  if (workersInAll.is !== "read") return workersInAll;
  return {
    is: "seen",
    ...partedNow({ before: before.read, held: held.read, after: after.read }),
    workersInAll: workersInAll.read,
    everRun: everRun.read,
  };
};

/** The look, at what's under `home`. */
export const lookUnder = (home: FolderPath): ReturnType<LookAtChecks> => {
  const places = placesIn(home);
  const there = triedThere(places.record);
  if (there.is !== "read") return there;
  if (!there.read) return { is: "no-record" };
  const record = tried(places.record, () => openedToRead(places.record));
  if (record.is !== "read") return record;
  try {
    return closedToThis(record.read, places) ?? seenIn(record.read, places);
  } finally {
    record.read.close();
  }
};

export const lookAtChecks: LookAtChecks = () => lookUnder(folderPathSchema.parse(homedir()));
