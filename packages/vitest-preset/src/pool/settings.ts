import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import {
  CHECK_WORKERS_FILE,
  type CheckWorkers,
  checkWorkersSchema,
} from "./workerPool.contract.ts";

/**
 * The workspace's settings, at the repo's root. In no task's inputs, on purpose: how many workers a suite had changes how long
 * it takes, and not what it shows, so a check that passed stays passed when they change (slice-031h, Design 7).
 */

type Folder = ReturnType<typeof join>;

/** What the file at `repo` holds; one that's wrong, or isn't there, is refused by its whole path. */
export const checkWorkersIn = (repo: Folder): CheckWorkers => {
  const path = join(repo, CHECK_WORKERS_FILE);
  try {
    return checkWorkersSchema.parse(JSON.parse(readFileSync(path, "utf8")));
  } catch (error) {
    const why = error instanceof z.ZodError ? z.prettifyError(error) : String(error);
    throw new Error(`${path} can't be used: ${why}`, { cause: error });
  }
};
