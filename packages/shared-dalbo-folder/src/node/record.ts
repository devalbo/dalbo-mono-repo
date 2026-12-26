import { shownWords } from "dalbo-brands";
import type { Workers } from "#src/machine.contract.ts";
import { RECORD_FORMAT_WITH_USUAL_TIMES } from "#src/heaviest.contract.ts";
import type { FolderNeeds } from "#src/open/needs.ts";
import type { Moment, RecordChange, RecordFormat } from "#src/sharedRecord.contract.ts";
import { applied, lostFreed } from "./changing.ts";
import { broughtUp, recordMade } from "#src/node/formats/made.ts";
import type { Places } from "./places.ts";
import { endedOf, formatIn, lastIn, runningIn } from "./rows.ts";
import { type Connection, isBusy, openedToChange, openedToRead } from "./sqlite.ts";
import { usualTimeIn } from "./usualTimes.ts";

/** The record in SQLite (slice-031h2, Designs 1 and 2): one change at a time, each a transaction, and a read that waits for none. */

export interface RecordInSqlite {
  readonly record: FolderNeeds["record"];
  readonly lastChange: () => RecordChange;
  readonly format: () => RecordFormat;
}

/** Whether another has the record now; anything else that's wrong is thrown. */
const begun = (connection: Connection) => {
  try {
    connection.exec(shownWords("begin immediate"));
    return true;
  } catch (error) {
    if (isBusy(error)) return false;
    throw error;
  }
};

/** The record's format; one that a newer dalbo has closed to this one is refused, and nothing here is changed. */
const allowed = (connection: Connection, { record }: Places) => {
  const format = formatIn(connection, record);
  const { oldestAllowed } = format;
  if (oldestAllowed <= RECORD_FORMAT_WITH_USUAL_TIMES) return format;
  throw new Error(
    `${record} needs a dalbo that knows format ${oldestAllowed}, and the one in ${process.cwd()} knows ${RECORD_FORMAT_WITH_USUAL_TIMES}: merge main there`,
  );
};

export const recordInSqlite = (
  places: Places,
  now: () => Moment,
  limit: () => Workers,
): RecordInSqlite => {
  recordMade(places, now());
  const changing = openedToChange(places.record);
  const reading = openedToRead(places.record);
  allowed(reading, places);
  return {
    lastChange: () => lastIn(reading, places.record),
    format: () => formatIn(reading, places.record),
    record: {
      running: () => runningIn(reading, places.record),
      endedOf: (run) => endedOf(reading, places.record, run),
      usualTime: (of) => usualTimeIn(reading, places.record, of),
      atOnce: (work) => {
        if (!begun(changing)) return { is: "busy" };
        try {
          broughtUp(changing, allowed(changing, places));
          lostFreed(changing, now());
          const { changes, answer } = work({
            running: runningIn(changing, places.record),
            change: lastIn(changing, places.record).number,
          });
          applied(changing, changes, now(), limit());
          changing.exec(shownWords("commit"));
          return { is: "done", answer };
        } catch (error) {
          changing.exec(shownWords("rollback"));
          throw error;
        }
      },
    },
  };
};
