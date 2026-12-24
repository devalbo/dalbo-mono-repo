import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import {
  CHECK_WORKERS_FILE,
  checkWorkersSchema,
  MACHINE_FOLDER,
  MACHINE_SETTINGS_FILE,
  machineSettingsSchema,
  POOL_FOLDER,
} from "./workerPool.contract.ts";
import type { CheckWorkers, MachineSettings } from "./workerPool.contract.ts";
import type { Pools, SlotPath, Workers } from "./workerPool.ts";

/**
 * The pool's two settings files: the machine's, under the home, and the workspace's, at the repo's root. Neither is in
 * any task's inputs, on purpose: how many workers a suite had changes how long it takes, and not what it shows, so a
 * check that passed stays passed when one of them changes (slice-031h, Design 7).
 */

const DEFAULTS: MachineSettings = { pool: { coresPercent: 95 } };
const GONE = z.object({ code: z.literal("ENOENT") });

/** What `path` holds, by `schema`; a file that's wrong is refused by its whole path. */
const readBy = <Read>(path: SlotPath, schema: z.ZodType<Read>, instead?: Read): Read => {
  try {
    return schema.parse(JSON.parse(readFileSync(path, "utf8")));
  } catch (error) {
    if (instead !== undefined && GONE.safeParse(error).success) return instead;
    const why = error instanceof z.ZodError ? z.prettifyError(error) : String(error);
    throw new Error(`${path} can't be used: ${why}`, { cause: error });
  }
};

export const machineSettingsIn = (home: SlotPath): MachineSettings =>
  readBy(join(home, MACHINE_SETTINGS_FILE), machineSettingsSchema, DEFAULTS);

export const checkWorkersIn = (repo: SlotPath): CheckWorkers =>
  readBy(join(repo, CHECK_WORKERS_FILE), checkWorkersSchema);

/** The pool's size on a machine of `cores`: its share of them, never over its limit, nor under 1. */
export const poolSizeOf = ({ pool }: MachineSettings, cores: Workers): Workers =>
  Math.max(
    1,
    Math.min(Math.floor((cores * pool.coresPercent) / 100), pool.maxCoresAllowed ?? cores),
  );

/** The folders of slots a suite of this workspace claims in. */
export const poolsOf = (home: SlotPath, size: Workers, rules: CheckWorkers): Pools => {
  const folder = join(home, MACHINE_FOLDER, POOL_FOLDER);
  const machine = { folder, size };
  return rules.maxWorkersAllowed === undefined
    ? [machine]
    : [
        { folder: join(folder, "workspaces", rules.workspace), size: rules.maxWorkersAllowed },
        machine,
      ];
};
