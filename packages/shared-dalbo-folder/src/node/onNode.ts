import { mkdirSync } from "node:fs";
import { availableParallelism } from "node:os";
import { workersInAllOf } from "#src/decide/workersInAll.ts";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { lifeInFiles } from "./life.ts";
import { type FolderPath, placesIn } from "./places.ts";
import { recordInSqlite } from "./record.ts";
import { settingsIn } from "./settings.ts";
import { type Checked, once, thisProcess } from "./thisProcess.ts";
import { viewInFile } from "./view.ts";

/** Everything the package needs, on Node (slice-031h2, Design 6): the record under `home`, this process, and its clock. */

export interface OnNode {
  readonly home: FolderPath;
  readonly checked: Checked;
}

export const needsOnNode = ({ home, checked }: OnNode): SharedFolderNeeds => {
  const places = placesIn(home);
  mkdirSync(places.folder, { recursive: true });
  const here = thisProcess(checked);
  const sayOnce = once(here.say.line);
  const settings = () => settingsIn(places, sayOnce);
  const { record, lastChange, format } = recordInSqlite(places, here.now, () =>
    workersInAllOf(settings(), availableParallelism()),
  );
  return {
    ...here,
    record,
    lastChange,
    ...viewInFile(places, format),
    life: lifeInFiles(places, here.pid(), here.pause),
    settings,
    cores: availableParallelism,
  };
};
