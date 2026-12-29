import { appendFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import type { AddsToLog } from "#src/commands/check/checkPorts.ts";

/** The logs of checks, on Node: added to and never written over, each time in one write at the file's end, so two dalbos at once don't mix (slice-003a4, Design 3). */
export const nodeAddsToLog: AddsToLog = async (log, text) => {
  await mkdir(dirname(log), { recursive: true });
  await appendFile(log, text);
};
