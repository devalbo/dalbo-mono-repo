import { shownWords } from "dalbo-brands";
import type { z } from "zod";
import type { ChecksNow } from "#src/checksNow.contract.ts";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { type RunAndSuites, suiteSchema } from "#src/sharedRecord.contract.ts";
import { letsRunIn } from "./letsRun.ts";
import { locksIn } from "./locksFromHere.ts";
import type { RunGiven, SuiteGiven } from "./rows.ts";
import { rowsIn } from "./rowsWritten.ts";

/**
 * A home's record as whoever runs checks leaves it (slice-046f1), for another package's tests to look at: each check and suite holds its lock
 * from here till it's let go of, as the system does for a process that ends.
 */

type RunRow = RunAndSuites["run"];

export interface ChecksOnDisk {
  /** The most workers in all: the settings' own limit, which a computer with fewer cores than that comes under. */
  readonly letsRun: (most: ChecksNow["workersInAll"]) => void;
  readonly startsRun: (given: RunGiven) => RunRow;
  /** It has as many workers as `had`, and none where that's null. */
  readonly startsSuite: (run: RunRow, given: SuiteGiven) => void;
  /** One that's one process: its command and its suite have one lock between them, the suite's. */
  readonly startsAlone: (run: RunGiven, suite: SuiteGiven) => void;
  readonly endsRun: (run: RunRow) => void;
  /** Every lock let go of, and nothing said in the record. */
  readonly killsAll: () => void;
  /** Closed to a dalbo that knows the format this one does and no later. */
  readonly closesToOlder: () => void;
  /** Its suites' rows, spoiled. */
  readonly spoilsSuites: () => void;
}

const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");

type Starts = Pick<ChecksOnDisk, "startsRun" | "startsSuite" | "startsAlone">;
const startsIn = (
  rows: ReturnType<typeof rowsIn>,
  { hold }: Pick<ReturnType<typeof locksIn>, "hold">,
): Starts => ({
  startsRun: (given) => {
    const run = rows.run(given);
    hold(run);
    return run;
  },
  startsSuite: (run, given) => {
    hold(rows.suite(run, given));
  },
  startsAlone: (given, suite) => {
    const run = rows.run(given);
    hold(rows.suite(run, { ...suite, pid: run.pid }));
  },
});

export const checksOnDisk = (home: z.input<typeof folderPathSchema>): ChecksOnDisk => {
  const places = placesIn(folderPathSchema.parse(home));
  const [locks, rows] = [locksIn(places), rowsIn(places)];
  return {
    letsRun: letsRunIn(places),
    ...startsIn(rows, locks),
    endsRun: ({ id }) => {
      rows.change({ ended: [{ id, how: FINISHED, exitCode: null }] });
      locks.letGo(id);
    },
    killsAll: locks.letAllGo,
    closesToOlder: () => {
      rows.byHand(shownWords("update record_format set format = 2, oldestAllowed = 2"));
    },
    spoilsSuites: () => {
      rows.byHand(shownWords("update suites set package = ''"));
    },
  };
};
