import type { ShownWords } from "dalbo-brands";
import type { Places } from "#src/node/places.ts";
import { recordInSqlite } from "#src/node/record.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import type { RecordChanges } from "#src/sharedDalboFolder.contract.ts";
import {
  momentSchema,
  type RunAndSuites,
  type Suite,
  type TakenWorker,
} from "#src/sharedRecord.contract.ts";
import { having, type RunGiven, runOf, type SuiteGiven } from "./rows.ts";

/** The record's rows, written as a suite writes them, and by hand (slice-046f1). */

const AT = momentSchema.parse("2026-12-24T09:30:00.000Z");
/** What's kept with a change of how many workers there may be: nothing here reads it. */
const MOST: TakenWorker["worker"] = 100;

export interface RowsWritten {
  readonly change: (changes: RecordChanges) => void;
  readonly run: (given: RunGiven) => RunAndSuites["run"];
  readonly suite: (run: RunAndSuites["run"], given: SuiteGiven) => Suite;
  readonly byHand: (sql: ShownWords) => void;
}

const changeIn =
  (places: Places): RowsWritten["change"] =>
  (changes) => {
    const { record } = recordInSqlite(
      places,
      () => AT,
      () => MOST,
    );
    record.atOnce(() => ({ changes, answer: 0 }));
  };

export const rowsIn = (places: Places): RowsWritten => {
  const taken = new Set<TakenWorker["worker"]>();
  const change = changeIn(places);
  return {
    change,
    run: (given) => {
      const run = runOf(given);
      change({ run, ended: [] });
      return run;
    },
    suite: (run, given) => {
      const numbers = Array.from({ length: given.had ?? 0 }, (_, at) => taken.size + at + 1);
      const {
        suites: [its],
      } = having(run, numbers, { startedAt: null, had: null, ...given });
      for (const number of numbers) taken.add(number);
      // can't happen: `having` gives a run its one suite
      if (its === undefined) throw new Error("a run was made with no suite");
      change({ ...its, ended: [] });
      return its.suite;
    },
    byHand: (sql) => {
      const record = openedToChange(places.record);
      record.exec(sql);
      record.close();
    },
  };
};
