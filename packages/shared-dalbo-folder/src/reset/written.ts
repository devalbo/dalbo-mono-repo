import { rmSync, truncateSync } from "node:fs";
import type { FolderPath, Places } from "#src/node/places.ts";
import { formatIn, lastIn } from "#src/node/rows.ts";
import { openedToRead } from "#src/node/sqlite.ts";
import { viewInFile } from "#src/node/view.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import { type Moment, RECORD_FORMAT } from "#src/sharedRecord.contract.ts";
import { putOver, type PutOver } from "./putOver.ts";
import type { KeptAside, ResetEnded, WasWrong } from "./reset.contract.ts";
import { type Stopped, stoppedBefore, stoppedUnderLock } from "./stopped.ts";

/** The new record written over the old one, and over one that can't be written over as it is (slice-031h6, Design 2). */

export interface Resetting {
  readonly places: Places;
  readonly now: () => Moment;
  /** How long another may have the record, and how long another reset may take, before this one gives up. */
  readonly busyAfter: Wait;
  readonly turnAfter: Wait;
}

export interface Copied {
  readonly aside: KeptAside;
  readonly was: WasWrong;
  readonly made: FolderPath;
  /** Said as soon as the old record has gone: its copy is to stay, whatever comes after. */
  readonly keep: () => void;
}

/** The view, last of all, from the new record: else it would name runs that the record hasn't. */
const viewed = (places: Places) => {
  const { record: file } = places;
  const record = openedToRead(file);
  try {
    viewInFile(places, () => formatIn(record, file)).view([], lastIn(record, file));
  } finally {
    record.close();
  }
};

/** The file cut to nothing, and what SQLite had beside it taken away. From here its copy is all there is of it. */
const cut = ({ record }: Places, keep: () => void) => {
  truncateSync(record);
  keep();
  for (const beside of ["-wal", "-shm"]) rmSync(`${record}${beside}`, { force: true });
};

/** What came of it where the old record is as it was, but for one that's been written over. */
const cameOf = (
  over: Exclude<PutOver<Stopped>, { readonly is: "not-as-it-is" }>,
  places: Places,
  { aside, was, keep }: Copied,
): ResetEnded => {
  if (over.is === "stopped") return over.found;
  if (over.is === "busy") return { is: "record-busy", aside: null };
  keep();
  viewed(places);
  return { is: "put-right", was, aside, format: RECORD_FORMAT, usualTimes: "not-known-here" };
};

export const written = async (
  { places, now, busyAfter }: Resetting,
  copied: Copied,
): Promise<ResetEnded> => {
  const over = { look: () => stoppedUnderLock(places, now()), busyAfter };
  const first = await putOver(copied.made, places.record, over);
  if (first.is !== "not-as-it-is") return cameOf(first, places, copied);
  const stopped = stoppedBefore(places, now());
  if (stopped !== null) return stopped;
  cut(places, copied.keep);
  const second = await putOver(copied.made, places.record, over);
  return second.is === "over"
    ? cameOf(second, places, copied)
    : { is: "record-busy", aside: copied.aside };
};
