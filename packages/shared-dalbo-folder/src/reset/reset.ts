import { randomUUID } from "node:crypto";
import { mkdirSync, rmSync, truncateSync } from "node:fs";
import { newRecordAt } from "#src/node/making/made.ts";
import { folderPathSchema, type FolderPath, type Places } from "#src/node/places.ts";
import { formatIn, lastIn } from "#src/node/rows.ts";
import { openedToRead } from "#src/node/sqlite.ts";
import { viewInFile } from "#src/node/view.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import { type Moment, RECORD_FORMAT } from "#src/sharedRecord.contract.ts";
import { named, oldestAllowedIn, wasWrong } from "./asItWas.ts";
import { asideIn, asidesIn, keptAside } from "./copied.ts";
import { putOver, type PutOver } from "./putOver.ts";
import type { KeptAside, ResetEnded, WasWrong } from "./reset.contract.ts";
import { seenRunning } from "./running.ts";
import { turnAt } from "./turn.ts";

/** The computer's record of who has which workers, put right (slice-031h6): copied aside, and the same file written again. */

export interface Resetting {
  readonly places: Places;
  readonly now: () => Moment;
  /** How long another may have the record, and how long another reset may take, before this one gives up. */
  readonly busyAfter: Wait;
  readonly turnAfter: Wait;
}

type Stopped = Extract<ResetEnded, { readonly is: "refused" | "needs-newer" }>;

/** What stops a reset, whatever is wrong with the record: anybody running, or a record that a newer dalbo has closed to this one. */
const stoppedBy = ({ places, now }: Resetting): Stopped | null => {
  const [first, ...others] = seenRunning(places, now());
  if (first !== undefined) {
    const [one, ...more] = named(places, [first, ...others]);
    return one === undefined ? null : { is: "refused", running: [one, ...more] };
  }
  const oldestAllowed = oldestAllowedIn(places, places.folder);
  return oldestAllowed !== null && oldestAllowed > RECORD_FORMAT
    ? { is: "needs-newer", format: oldestAllowed }
    : null;
};

/** The view, last of all, from the new record: else it would name runs that the record hasn't. */
const viewed = (places: Places) => {
  const record = openedToRead(places.record);
  try {
    viewInFile(places, () => formatIn(record, places.record)).view(
      [],
      lastIn(record, places.record),
    );
  } finally {
    record.close();
  }
};

/** The file cut to nothing, for one that can't be written over as it is, and what SQLite had beside it taken away. From here its copy is all there is of it. */
const cut = ({ record }: Places, keep: () => void) => {
  truncateSync(record);
  keep();
  for (const beside of ["-wal", "-shm"]) rmSync(`${record}${beside}`, { force: true });
};

interface Copied {
  readonly aside: KeptAside;
  readonly was: WasWrong;
  readonly made: FolderPath;
  /** Said as soon as the old record has gone: its copy is to stay, whatever comes after. */
  readonly keep: () => void;
}

/** What came of writing over it, where the old record had been cut to nothing first, or not. */
const cameOf = (
  over: PutOver<Stopped>,
  { aside, was, keep }: Copied,
  isCut: boolean,
): ResetEnded => {
  if (over.is === "over") {
    keep();
    return { is: "put-right", was, aside, format: RECORD_FORMAT, usualTimes: "not-known-here" };
  }
  if (isCut) return { is: "record-busy", aside };
  return over.is === "stopped" ? over.found : { is: "record-busy", aside: null };
};

const written = async (resetting: Resetting, copied: Copied): Promise<ResetEnded> => {
  const { places, busyAfter } = resetting;
  const look = () => stoppedBy(resetting);
  const over = await putOver(copied.made, places.record, { look, busyAfter });
  if (over.is !== "not-as-it-is") return cameOf(over, copied, false);
  const found = look();
  if (found !== null) return found;
  cut(places, copied.keep);
  return cameOf(await putOver(copied.made, places.record, { look, busyAfter }), copied, true);
};

/** With its turn had. Where nothing was changed, the copy it had made is taken away again, since what it's of is still there. */
const resetNow = async (resetting: Resetting): Promise<ResetEnded> => {
  const { places, now } = resetting;
  const stopped = stoppedBy(resetting);
  if (stopped !== null) return stopped;
  const made = folderPathSchema.parse(`${places.record}.${randomUUID()}.making`);
  const aside = keptAside(places, now());
  const kept = new Set<KeptAside>();
  const keep = () => {
    kept.add(aside);
  };
  try {
    const was = wasWrong(places, asideIn(places, aside));
    newRecordAt(made, now());
    const ended = await written(resetting, { aside, was, made, keep });
    if (ended.is === "put-right") viewed(places);
    return ended;
  } finally {
    rmSync(made, { force: true });
    if (!kept.has(aside)) rmSync(asideIn(places, aside), { recursive: true, force: true });
  }
};

/** Whether the reset that this one waited for has put the record right: there's a copy that wasn't there, and the record reads well. */
const anotherDid = (places: Places, before: ReadonlySet<KeptAside>) =>
  [...asidesIn(places)].some((aside) => !before.has(aside)) &&
  wasWrong(places, places.folder).is === "nothing-found";

export const recordReset = async (resetting: Resetting): Promise<ResetEnded> => {
  const { places, turnAfter } = resetting;
  mkdirSync(places.folder, { recursive: true });
  const before = asidesIn(places);
  const turn = await turnAt(places, turnAfter);
  if (turn === null) return { is: "record-busy", aside: null };
  try {
    if (turn.is === "had-after-another" && anotherDid(places, before)) return { is: "another-did" };
    return await resetNow(resetting);
  } finally {
    turn.done();
  }
};
