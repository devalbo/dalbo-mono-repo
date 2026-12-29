import { readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { type FilePath, filePathSchema, runIdSchema, type Timestamp } from "dalbo-facts";
import type { ClearsReports } from "#src/commands/check/checkPorts.ts";

/** Runs' reports taken away once they're old enough (slice-003a4, Design 11): only a folder named as a run, whatever else is there let be. */

const nothing = (): void => {
  // a report that's still there after its time changes no check
};

const clearedIfOld = async (report: FilePath, before: Timestamp): Promise<void> => {
  const { mtime } = await stat(report);
  if (mtime.getTime() < Date.parse(before)) await rm(report, { recursive: true, force: true });
};

export const nodeClearsReports: ClearsReports = async (reports, before) => {
  const names = await readdir(reports).catch(() => []);
  const runs = names.filter((name) => runIdSchema.safeParse(name).success);
  const folders = runs.map((name) => filePathSchema.parse(join(reports, name)));
  await Promise.all(folders.map((folder) => clearedIfOld(folder, before).catch(nothing)));
};
