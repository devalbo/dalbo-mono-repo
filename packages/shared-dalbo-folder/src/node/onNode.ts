import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { availableParallelism } from "node:os";
import type { ShownWords } from "dalbo-brands";
import { waitingLine } from "#src/say/waiting.ts";
import type { FolderNeeds } from "#src/open/needs.ts";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import {
  checkRunIdSchema,
  checkRunSchema,
  momentSchema,
  suiteIdSchema,
} from "#src/sharedRecord.contract.ts";
import { workersInAllOf } from "#src/decide/workersInAll.ts";
import { lifeInFiles } from "./life.ts";
import { type FolderPath, placesIn } from "./places.ts";
import { recordInSqlite } from "./record.ts";
import { settingsIn } from "./settings.ts";
import { viewInFile } from "./view.ts";

/** Everything the package needs, on Node (slice-031h2, Design 6): the record under `home`, this process, and its clock. */

/** Which folder is checked, and at which commit: a suite by itself asks git nothing, and says null. */
export type Checked = Omit<ReturnType<SharedFolderNeeds["from"]>, "who">;

export interface OnNode {
  readonly home: FolderPath;
  readonly checked: Checked;
}

const A_SECOND_MS = 1000;
/** One cell to wait on, so a pause holds this process without a busy loop. */
const PAUSED = new Int32Array(new SharedArrayBuffer(4));

const pause: SharedFolderNeeds["pause"] = (wait) => {
  Atomics.wait(PAUSED, 0, 0, wait);
};
const now = () => momentSchema.parse(new Date().toISOString());
const line = (words: ShownWords) => {
  process.stderr.write(`dalbo workers: ${words}\n`);
};
/** Each line once: the settings are read again at each look. */
const once = () => {
  const said = new Set<ShownWords>();
  return (words: ShownWords) => {
    if (said.has(words)) return;
    said.add(words);
    line(words);
  };
};

export const needsOnNode = ({ home, checked }: OnNode): FolderNeeds => {
  const places = placesIn(home);
  mkdirSync(places.folder, { recursive: true });
  const sayOnce = once();
  const settings = () => settingsIn(places, sayOnce);
  const pid = checkRunSchema.shape.pid.parse(process.pid);
  const { record, lastChange, format } = recordInSqlite(places, now, () =>
    workersInAllOf(settings(), availableParallelism()),
  );
  return {
    record,
    lastChange,
    ...viewInFile(places, format),
    life: lifeInFiles(places, pid, pause),
    settings,
    cores: availableParallelism,
    newId: {
      run: () => checkRunIdSchema.parse(randomUUID()),
      suite: () => suiteIdSchema.parse(randomUUID()),
    },
    from: () => ({
      who: checkRunSchema.shape.who.safeParse(process.env["DALBO_CLANKER"]).data ?? null,
      ...checked,
    }),
    pid: () => pid,
    now,
    pause,
    eachSecond: (tick) => {
      setInterval(tick, A_SECOND_MS).unref();
    },
    asItEnds: (work) => {
      process.once("exit", work);
    },
    say: { line, waiting: waitingLine },
  };
};
