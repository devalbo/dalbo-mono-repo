import type { MachineSettings, Workers } from "#src/machine.contract.ts";
import { CORES_PERCENT_UNSET } from "#src/sharedDalboFolder.contract.ts";

/** With no settings file: format 1's for good. */
export const SETTINGS_UNSET: MachineSettings = { pool: { coresPercent: CORES_PERCENT_UNSET } };

/** The computer's limit, on `cores` of them: its share, never over the most it's let have, nor under 1. */
export const workersInAllOf = ({ pool }: MachineSettings, cores: Workers): Workers =>
  Math.max(
    1,
    Math.min(Math.floor((cores * pool.coresPercent) / 100), pool.maxCoresAllowed ?? cores),
  );
