import { existsSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import type { FilePath } from "dalbo-facts";
import type { RealRun } from "#tests/helpers/realDalbo.ts";

/** Whether `file` is there before `running` ends, looked for till one or the other. */
export const thereBeforeEnd = async (
  file: FilePath,
  running: Promise<RealRun>,
): Promise<ReturnType<typeof existsSync>> => {
  if (existsSync(file)) return true;
  const ended = await Promise.race([running, sleep(10, null)]);
  return ended === null ? thereBeforeEnd(file, running) : existsSync(file);
};
