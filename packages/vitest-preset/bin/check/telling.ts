import { appendFileSync } from "node:fs";
import { CHECK_RUN_VARIABLE, checkRunSchema, sharedDalboFolder } from "dalbo-shared-dalbo-folder";
import type { ToldFile } from "#src/runs/handed.ts";
import type { RunSeen } from "#src/runs/results.ts";
import type { Tells } from "#src/runs/told.ts";
import { waitedIn } from "#src/runs/waited.ts";

/** What a run tells, put in the file it was given, and how long its suites waited, by this computer's record (slice-003a4). */

/** Nobody's told where no file was given. A line that can't be written stops no check: whoever listens finds it missing, and says so. */
export const tellingIn =
  (file: ToldFile | null): Tells =>
  (line) => {
    if (file === null) return;
    try {
      appendFileSync(file, `${JSON.stringify(line)}\n`);
    } catch (error) {
      process.stderr.write(`checks: what's told can't be written: ${String(error)}\n`);
    }
  };

const nobodyKnows: RunSeen["waited"] = () => null;
/** By the record as it is now; not known where the run has no row there, or it can't be read. */
export const waitedNow = (): RunSeen["waited"] => {
  const run = checkRunSchema.shape.id.safeParse(process.env[CHECK_RUN_VARIABLE]);
  if (!run.success) return nobodyKnows;
  try {
    return waitedIn(sharedDalboFolder().suitesEndedOf(run.data));
  } catch {
    return nobodyKnows;
  }
};
