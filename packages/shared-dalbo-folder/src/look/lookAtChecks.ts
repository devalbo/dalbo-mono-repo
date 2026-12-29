import { statSync } from "node:fs";
import { availableParallelism, homedir } from "node:os";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import type { ChecksNotSeen, ChecksNow, LookAtChecks } from "#src/checksNow.contract.ts";
import { partedNow } from "#src/decide/checksNow.ts";
import { workersInAllOf } from "#src/decide/workersInAll.ts";
import { isLocked } from "#src/node/life.ts";
import { type FolderPath, folderPathSchema, type Places, placesIn } from "#src/node/places.ts";
import { everRunIn, formatIn, runningIn } from "#src/node/rows.ts";
import { settingsIn } from "#src/node/settings.ts";
import { type Connection, openedToRead } from "#src/node/sqlite.ts";
import { type LivingId, RECORD_FORMAT, type RunAndSuites } from "#src/sharedRecord.contract.ts";

/**
 * What's running on this computer, for a command that runs no suite (slice-046f1, Design 1): the record opened to read alone, and each lock
 * shared for a moment. It makes nothing, and what it can't read is an answer too.
 */

/** One file that can't be read, and why: caught below, and never seen outside. */
class NotRead extends Error {
  readonly file: FolderPath;
  constructor(file: FolderPath, cause: Error) {
    super(cause.message.replace(`${file} `, ""), { cause });
    this.file = file;
  }
}

/** `work`, which reads `file`: whatever is wrong is that file's, but where another it reads was named already. */
const reading = <Read>(file: FolderPath, work: () => Read): Read => {
  try {
    return work();
  } catch (error) {
    if (error instanceof NotRead) throw error;
    throw new NotRead(file, z.instanceof(Error).parse(error));
  }
};

const isThere = (file: FolderPath) =>
  reading(file, () => statSync(file, { throwIfNoEntry: false }) !== undefined);

/** Whether a process holds it. One that isn't there any more is nobody's; one that is, and can't be read, isn't told. */
const isHeld = (file: FolderPath) => {
  try {
    return isLocked(file);
  } catch (error) {
    if (!isThere(file)) return false;
    return reading(file, () => {
      throw error;
    });
  }
};

/** Each open run's and suite's lock that's held. */
const heldIn = (
  { running }: Pick<Places, "running">,
  open: readonly RunAndSuites[],
): ReadonlySet<LivingId> => {
  const all = open.flatMap(({ run, suites }) => [run, ...suites.map(({ suite }) => suite)]);
  const held = all.filter(({ id, pid }) =>
    isHeld(folderPathSchema.parse(join(running, `${id}.${pid}`))),
  );
  return new Set(held.map(({ id }) => id));
};

/** Every open run, its suites and their workers as of one change, though others are being made. */
const openIn = (record: Connection, places: Places) => {
  record.exec(shownWords("begin"));
  const open = runningIn(record, places.record);
  record.exec(shownWords("commit"));
  return open;
};

const seenIn = (record: Connection, places: Places): ChecksNow | ChecksNotSeen => {
  const { oldestAllowed } = formatIn(record, places.record);
  if (oldestAllowed > RECORD_FORMAT) {
    const file = shownWords(places.record);
    return { is: "needs-newer", file, needs: oldestAllowed, knows: RECORD_FORMAT };
  }
  const before = openIn(record, places);
  const held = heldIn(places, before);
  const after = openIn(record, places);
  const settings = reading(places.settings, () => settingsIn(places, () => {}));
  return {
    is: "seen",
    ...partedNow({ before, held, after }),
    workersInAll: workersInAllOf(settings, availableParallelism()),
    everRun: everRunIn(record, places.record),
  };
};

/** The look, at what's under `home`. */
export const lookUnder = (home: FolderPath): ReturnType<LookAtChecks> => {
  const places = placesIn(home);
  try {
    if (!isThere(places.record)) return { is: "no-record" };
    return reading(places.record, () => {
      const record = openedToRead(places.record);
      try {
        return seenIn(record, places);
      } finally {
        record.close();
      }
    });
  } catch (error) {
    const { file, message } = z.instanceof(NotRead).parse(error);
    return { is: "unreadable", file: shownWords(file), why: shownWords(message) };
  }
};

export const lookAtChecks: LookAtChecks = () => lookUnder(folderPathSchema.parse(homedir()));
