import { shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Workers } from "#src/machine.contract.ts";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import {
  type Moment,
  RECORD_FORMAT,
  type RecordChange,
  recordChangeSchema,
  recordFormatSchema,
} from "#src/sharedRecord.contract.ts";
import { applied } from "./changing.ts";
import { recordMade } from "./made.ts";
import type { Places } from "./places.ts";
import { endedOf, runningIn } from "./rows.ts";
import { type Connection, openedToChange, openedToRead } from "./sqlite.ts";

/** The record in SQLite (slice-031h2, Designs 1 and 2): one change at a time, each a transaction, and a read that waits for none. */

const BUSY = z.object({ errcode: z.literal(5) });

export interface RecordInSqlite {
  readonly record: SharedFolderNeeds["record"];
  readonly lastChange: () => RecordChange;
}

const lastIn = (connection: Connection): RecordChange =>
  recordChangeSchema.parse({
    ...connection.all(shownWords("select number, at from changes order by number desc limit 1"))[0],
  });

/** Whether another has the record now; anything else that's wrong is thrown. */
const begun = (connection: Connection) => {
  try {
    connection.exec(shownWords("begin immediate"));
    return true;
  } catch (error) {
    if (BUSY.safeParse(error).success) return false;
    throw error;
  }
};

/** A record that a newer dalbo has closed to this one is refused, and nothing here is changed. */
const allowed = (connection: Connection, { record }: Places) => {
  const { oldestAllowed } = recordFormatSchema.parse({
    ...connection.all(shownWords("select format, oldestAllowed from record_format"))[0],
  });
  if (oldestAllowed <= RECORD_FORMAT) return;
  throw new Error(
    `${record} needs a dalbo that knows format ${oldestAllowed}, and the one in ${process.cwd()} knows ${RECORD_FORMAT}: merge main there`,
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
    lastChange: () => lastIn(reading),
    record: {
      running: () => runningIn(reading, places.record),
      endedOf: (run) => endedOf(reading, places.record, run),
      atOnce: (work) => {
        if (!begun(changing)) return { is: "busy" };
        try {
          allowed(changing, places);
          const { changes, answer } = work({
            running: runningIn(changing, places.record),
            change: lastIn(changing).number,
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
