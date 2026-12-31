import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { lifeInFiles } from "#src/node/life.ts";
import { type FolderPath, folderPathSchema, placesIn } from "#src/node/places.ts";
import type { SharedFolderNeeds, Wait } from "#src/sharedDalboFolder.contract.ts";
import { type SuiteId, suiteIdSchema } from "#src/sharedRecord.contract.ts";
import { aHome } from "./underHome.ts";

/** A folder of who's there, under a home made for the test, and what this process does in it (slice-031h2, Design 3). */
export interface LifeFolder {
  readonly home: FolderPath;
  readonly running: FolderPath;
  readonly life: SharedFolderNeeds["life"];
  /** A suite that isn't there yet, and the file it would have, held by this process. */
  readonly id: SuiteId;
  readonly file: FolderPath;
}

export const newId = (): SuiteId => suiteIdSchema.parse(randomUUID());
const CELL = new Int32Array(new SharedArrayBuffer(4));
export const waits: SharedFolderNeeds["pause"] = (wait: Wait) => {
  Atomics.wait(CELL, 0, 0, wait);
};

export const aFolder = (pause: SharedFolderNeeds["pause"]): LifeFolder => {
  const home = aHome();
  const places = placesIn(home);
  const id = newId();
  return {
    home,
    id,
    running: places.running,
    life: lifeInFiles(places, process.pid, pause),
    file: folderPathSchema.parse(join(places.running, `${id}.${process.pid}`)),
  };
};
