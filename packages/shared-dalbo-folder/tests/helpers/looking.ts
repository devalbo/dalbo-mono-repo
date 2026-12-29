import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { lifeInFiles } from "#src/node/life.ts";
import { type FolderPath, folderPathSchema, type Places, placesIn } from "#src/node/places.ts";
import { checkRunSchema, type LivingId, type RunAndSuites } from "#src/sharedRecord.contract.ts";
import { change } from "./recordOnDisk.ts";
import { having, runOf } from "#shared-test/rows.ts";
import { aHome } from "./underHome.ts";

/** A record on disk with one check open, by this process, for a look at it (slice-046f1). */
export interface OneOpen {
  readonly home: FolderPath;
  readonly places: Places;
  readonly check: RunAndSuites;
  /** Its suite's file, which nobody holds till `hold`. */
  readonly file: FolderPath;
  readonly hold: (id: LivingId) => void;
}

const HERE = { pid: process.pid };

export const oneOpen = (): OneOpen => {
  const home = aHome();
  const places = placesIn(home);
  const run = runOf({ ...HERE, branch: checkRunSchema.shape.branch.parse("slice-001-one") });
  const check = having(run, [1, 2], HERE);
  const life = lifeInFiles(places, process.pid, () => {});
  change(places, { run, ended: [] });
  for (const { suite, workers } of check.suites) change(places, { suite, workers, ended: [] });
  const [its] = check.suites;
  const file = folderPathSchema.parse(join(places.running, `${its?.suite.id}.${process.pid}`));
  return { home, places, check, file, hold: life.hold };
};

/** A lock's file that isn't one: long enough for SQLite to read as a page's beginning. */
export const somethingElse = (file: FolderPath): void => {
  writeFileSync(file, "something else, long enough to be read as a page's beginning".repeat(20));
};
