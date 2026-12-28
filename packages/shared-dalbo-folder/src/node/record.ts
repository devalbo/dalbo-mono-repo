import { shownWords } from "dalbo-brands";
import type { Workers } from "#src/machine.contract.ts";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import {
  type Moment,
  RECORD_FORMAT,
  type RecordChange,
  type RecordFormat,
} from "#src/sharedRecord.contract.ts";
import { applied, lostFreed } from "./changing.ts";
import { recordMade } from "#src/node/making/made.ts";
import type { Places } from "./places.ts";
import { endedOf, formatIn, lastIn, runningIn } from "./rows.ts";
import { type Connection, isBusy, openedToChange, openedToRead } from "./sqlite.ts";

/** The record in SQLite (slice-031h2, Designs 1 and 2): one change at a time, each a transaction, and a read that waits for none. */

export interface RecordInSqlite {
  readonly record: SharedFolderNeeds["record"];
  readonly lastChange: () => RecordChange;
  readonly format: () => RecordFormat;
}

/** Whether another has the record now; anything else that's wrong is thrown. */
const begun = (connection: Connection) =>
  !isBusy(() => {
    connection.exec(shownWords("begin immediate"));
  });

/** A record that a newer dalbo has closed to this one is refused, and nothing here is changed. */
const allowed = (connection: Connection, { record }: Places) => {
  const { oldestAllowed } = formatIn(connection, record);
  if (oldestAllowed <= RECORD_FORMAT) return;
  throw new Error(
    `${record} needs a dalbo that knows format ${oldestAllowed}, and the one in ${process.cwd()} knows ${RECORD_FORMAT}: merge main there`,
  );
};

/** What's asked afresh at each change. */
interface Clocks {
  readonly now: () => Moment;
  readonly limit: () => Workers;
}

/** One change, whole or not at all: one that throws leaves the record as it was. */
const atOnceIn =
  (
    changing: Connection,
    places: Places,
    { now, limit }: Clocks,
  ): RecordInSqlite["record"]["atOnce"] =>
  (work) => {
    if (!begun(changing)) return { is: "busy" };
    try {
      allowed(changing, places);
      lostFreed(changing, now());
      const { changes, answer } = work({
        running: runningIn(changing, places.record),
        change: lastIn(changing, places.record).number,
      });
      applied(changing, changes, { now: now(), limit: limit() });
      changing.exec(shownWords("commit"));
      return { is: "done", answer };
    } catch (error) {
      changing.exec(shownWords("rollback"));
      throw error;
    }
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
      atOnce: atOnceIn(changing, places, { now, limit }),
    },
  };
};
