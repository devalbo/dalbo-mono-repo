import { utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { onTestFinished } from "vitest";
import { lifeInFiles } from "#src/node/life.ts";
import type { Places } from "#src/node/places.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import type { Resetting } from "#src/reset/written.ts";
import type { LivingId } from "#src/sharedRecord.contract.ts";
import { NOW } from "#tests/helpers/recordOnDisk.ts";

/** Others beside a reset, for its tests: a suite that's running, and one that has the record for now (slice-031h6). */

/** This process holds the file of `id`, as a suite does; `keptAt` is its last sign of life. */
export const runningHere = (places: Places, id: LivingId, keptAt?: Date): void => {
  lifeInFiles(places, process.pid, () => {}).hold(id);
  const at = keptAt ?? new Date(NOW);
  utimesSync(join(places.running, `${id}.${process.pid}`), at, at);
};
/** Another is in the middle of a change, till it's let go. */
export const heldBy = ({ record }: Places): (() => void) => {
  const holder = openedToChange(record);
  holder.exec(shownWords("begin immediate"));
  const open = new Set([holder]);
  const letGo = () => {
    for (const each of open) each.close();
    open.clear();
  };
  onTestFinished(letGo);
  return letGo;
};
/** A file that's one of who's there by its name, and that SQLite can't read. */
export const cantBeLookedAt = (
  { running }: Places,
  id: LivingId,
  pid: Resetting["busyAfter"],
): void => {
  writeFileSync(join(running, `${id}.${pid}`), "A".repeat(9000));
};
