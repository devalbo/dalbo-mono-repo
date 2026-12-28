import type { MachineSettings, Workers } from "#src/machine.contract.ts";
import { CORES_PERCENT_UNSET } from "#src/sharedDalboFolder.contract.ts";
import { PERCENT_PER_SUITE_UNSET } from "./askingNow.contract.ts";

/** With no settings file: format 1's for good. */
export const SETTINGS_UNSET: MachineSettings = { pool: { coresPercent: CORES_PERCENT_UNSET } };

/** The computer's limit, on `cores` of them: its share, never over the most it's let have, nor under 1. */
export const workersInAllOf = ({ pool }: MachineSettings, cores: Workers): Workers =>
  Math.max(
    1,
    Math.min(Math.floor((cores * pool.coresPercent) / 100), pool.maxCoresAllowed ?? cores),
  );

/** The most any one suite may have, of `inAll` there are (slice-031h4): what the owner set, or a share of them, never more than there are nor under 1. */
export const mostPerSuiteOf = ({ pool }: MachineSettings, inAll: Workers): Workers =>
  Math.min(
    inAll,
    pool.maxWorkersPerSuite ?? Math.max(1, Math.floor((inAll * PERCENT_PER_SUITE_UNSET) / 100)),
  );
