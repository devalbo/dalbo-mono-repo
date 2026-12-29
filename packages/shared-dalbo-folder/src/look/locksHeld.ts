import { join } from "node:path";
import { isLocked } from "#src/node/life.ts";
import { type FolderPath, folderPathSchema, type Places } from "#src/node/places.ts";
import type { LivingId, RunAndSuites } from "#src/sharedRecord.contract.ts";
import { type NotRead, tried, triedThere, type WasRead } from "./tried.ts";

/** Which open runs and suites have their lock held, so their process is there (slice-046f1, Designs 2 and 6). */

/** One whose file isn't there any more is nobody's; one that is, and can't be read, isn't told. */
const lockOf = (file: FolderPath): WasRead<boolean> | NotRead => {
  const lock = tried(file, () => isLocked(file));
  if (lock.is === "read") return lock;
  const there = triedThere(file);
  return there.is === "read" && !there.read ? there : lock;
};

export const locksHeld = (
  { running }: Pick<Places, "running">,
  open: readonly RunAndSuites[],
): WasRead<ReadonlySet<LivingId>> | NotRead => {
  const held = new Set<LivingId>();
  for (const { id, pid } of open.flatMap(({ run, suites }) => [
    run,
    ...suites.map(({ suite }) => suite),
  ])) {
    const lock = lockOf(folderPathSchema.parse(join(running, `${id}.${pid}`)));
    if (lock.is !== "read") return lock;
    if (lock.read) held.add(id);
  }
  return { is: "read", read: held };
};
