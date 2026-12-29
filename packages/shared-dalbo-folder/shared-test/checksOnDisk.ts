import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { z } from "zod";
import type { ChecksNow } from "#src/checksNow.contract.ts";
import type { MachineSettings } from "#src/machine.contract.ts";
import { folderPathSchema, type Places, placesIn } from "#src/node/places.ts";
import { recordInSqlite } from "#src/node/record.ts";
import { type Connection, openedToChange } from "#src/node/sqlite.ts";
import type { Living, RecordChanges } from "#src/sharedDalboFolder.contract.ts";
import {
  type LivingId,
  momentSchema,
  type RunAndSuites,
  type Suite,
  suiteSchema,
  type TakenWorker,
  takenWorkerSchema,
} from "#src/sharedRecord.contract.ts";
import { type RunGiven, runOf, type SuiteGiven, suiteOf } from "./rows.ts";

/**
 * A home's record as whoever runs checks leaves it (slice-046f1), for another package's tests to look at: each check and suite holds its lock
 * from here till it's let go of, as the system does for a process that ends.
 */

type RunRow = RunAndSuites["run"];
type Pool = MachineSettings["pool"];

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

const EVERY_CORE: Pool["coresPercent"] = 100;
const AT = momentSchema.parse("2026-12-24T09:30:00.000Z");
const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");

/** The locks held from here, by whose they are. */
const locksIn = ({ running }: Places) => {
  const locks = new Map<LivingId, Connection>();
  return {
    hold: ({ id, pid }: Omit<Living, "keptAt">) => {
      mkdirSync(running, { recursive: true });
      const lock = openedToChange(folderPathSchema.parse(join(running, `${id}.${pid}`)));
      lock.exec(shownWords("begin exclusive"));
      locks.set(id, lock);
    },
    letGo: (id: LivingId) => {
      locks.get(id)?.close();
      locks.delete(id);
    },
    letAllGo: () => {
      for (const lock of locks.values()) lock.close();
      locks.clear();
    },
  };
};

/** The record's rows, written as a suite writes them, and by hand. */
const rowsIn = (places: Places) => {
  const taken: TakenWorker[] = [];
  const change = (changes: RecordChanges) => {
    const { record } = recordInSqlite(
      places,
      () => AT,
      () => EVERY_CORE,
    );
    record.atOnce(() => ({ changes, answer: 0 }));
  };
  return {
    change,
    run: (given: RunGiven): RunRow => {
      const run = runOf(given);
      change({ run, ended: [] });
      return run;
    },
    suite: (run: RunRow, given: SuiteGiven): Suite => {
      const suite = suiteOf(run, given);
      const workers = Array.from({ length: suite.had ?? 0 }, (_, at) =>
        takenWorkerSchema.parse({
          worker: taken.length + at + 1,
          suite: suite.id,
          doing: null,
          doingSince: null,
        }),
      );
      taken.push(...workers);
      change({ suite, workers, ended: [] });
      return suite;
    },
    byHand: (sql: ShownWords) => {
      const record = openedToChange(places.record);
      record.exec(sql);
      record.close();
    },
  };
};

const letsRunIn =
  ({ settings }: Places): ChecksOnDisk["letsRun"] =>
  (most) => {
    const pool: Pool = { coresPercent: EVERY_CORE, maxCoresAllowed: most };
    mkdirSync(dirname(settings), { recursive: true });
    writeFileSync(settings, JSON.stringify({ pool }));
  };

export const checksOnDisk = (home: z.input<typeof folderPathSchema>): ChecksOnDisk => {
  const places = placesIn(folderPathSchema.parse(home));
  const { hold, letGo, letAllGo } = locksIn(places);
  const rows = rowsIn(places);
  return {
    letsRun: letsRunIn(places),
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
    endsRun: ({ id }) => {
      rows.change({ ended: [{ id, how: FINISHED, exitCode: null }] });
      letGo(id);
    },
    killsAll: letAllGo,
    closesToOlder: () => {
      rows.byHand(shownWords("update record_format set format = 2, oldestAllowed = 2"));
    },
    spoilsSuites: () => {
      rows.byHand(shownWords("update suites set package = ''"));
    },
  };
};
