import { type FilePath, filePathSchema, storeFolderSchema } from "dalbo-facts";
import { type CheckLogs, checkLogsIn } from "#src/commands/check/checkLogs.ts";
import type { AddsToLog } from "#src/commands/check/checkPorts.ts";
import { filesOver } from "#tests/helpers/fakeFiles.ts";

/** The two logs of checks over a disk in memory (slice-003a4), for `dalbo check`'s tests. */

const FOLDER = storeFolderSchema.parse("/stores/a-repo");
export const RUNS_LOG = filePathSchema.parse(`${FOLDER}/check-runs.log.jsonl`);
export const RESULTS_LOG = filePathSchema.parse(`${FOLDER}/check-results.log.jsonl`);

/** `full`: the log that takes no more once it has so many lines, or none. */
export interface Disk {
  readonly full: { readonly log: FilePath; readonly from: ReadonlySet<FilePath>["size"] } | null;
}
export const TAKES_ALL: Disk = { full: null };

export const logsInMemory = ({ full }: Disk): CheckLogs => {
  const held = new Map<Parameters<AddsToLog>[0], Parameters<AddsToLog>[1][]>();
  const files = new Map<ReturnType<FilePath["toString"]>, ReturnType<FilePath["toString"]>>();
  const adds: AddsToLog = (log, text) => {
    const lines = held.get(log) ?? [];
    if (full?.log === log && lines.length >= full.from)
      return Promise.reject(new Error("ENOSPC: no space left"));
    held.set(log, [...lines, text]);
    files.set(log, [...lines, text].join(""));
    return Promise.resolve();
  };
  return checkLogsIn(FOLDER, adds, filesOver(files, [], {}, new Map()));
};
