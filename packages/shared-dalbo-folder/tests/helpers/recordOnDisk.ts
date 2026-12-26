import { type ShownWords, shownWords } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { placesIn, folderPathSchema, type Places } from "#src/node/places.ts";
import { recordInSqlite } from "#src/node/record.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import type { RecordChangesWithUsualTimes } from "#src/heaviest.contract.ts";
import { momentSchema } from "#src/sharedRecord.contract.ts";
import { having, runOf } from "./rows.ts";

/** The record in a real SQLite file, under a home made for the test (slice-031h2). */

export const NOW = momentSchema.parse("2026-12-24T15:00:00.000Z");
export const aHome = (): Places => placesIn(folderPathSchema.parse(tempFolder("shared-dalbo-")));
export const opened = (places: Places) =>
  recordInSqlite(
    places,
    () => NOW,
    () => 13,
  );
/** What a change by nobody in particular does. */
export const change = (places: Places, changes: RecordChangesWithUsualTimes) =>
  opened(places).record.atOnce(() => ({ changes, answer: 0 }));
/** Changes nothing, and finds nothing worth reading. */
export const NOTHING = shownWords("select 1");
/** Something done to the file by hand, and then what `asked` finds in it. */
export const byHand = ({ record }: Places, sql: ShownWords, asked: ShownWords = NOTHING) => {
  const connection = openedToChange(record);
  connection.exec(sql);
  const rows = connection.all(asked);
  connection.close();
  return rows;
};

export const RUN = runOf();
/** A run with one suite, which has two workers. */
export const ONE = having(RUN, [1, 2]);
/** A home whose record has that run going. */
export const homeWithOne = (): Places => {
  const places = aHome();
  change(places, { run: RUN, ended: [] });
  for (const { suite, workers } of ONE.suites) change(places, { suite, workers, ended: [] });
  return places;
};
