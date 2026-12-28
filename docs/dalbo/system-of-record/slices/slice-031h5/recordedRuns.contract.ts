import type { CheckRun, Moment, RecordFormat, Suite } from "#src/sharedRecord.contract.ts";

/** slice-031h5: what the record has of runs that were, for the simulator to take a queue from. By cl-albo1, 2026-12-28. In `packages/shared-dalbo-folder/src/recorded/`, since nothing else may open the record. */

export interface Between {
  readonly since: Moment;
  readonly until: Moment;
}

/** A run and all its suites, ended ones too. **How many workers one had is its `had`:** its rows in `workers` go as it ends, so none are given here to be misread (cl-vk7/769#1). */
export interface RecordedRun {
  readonly run: CheckRun;
  readonly suites: readonly Suite[];
}

/** `none-there`: there's no record on this computer, which isn't the same as one with no runs. `needs-newer`: a newer dalbo has closed it to this one, as to every other read. */
export type RunsRead =
  | { readonly is: "read"; readonly runs: readonly RecordedRun[] }
  | { readonly is: "none-there" }
  | { readonly is: "needs-newer"; readonly oldestAllowed: RecordFormat["oldestAllowed"] };

/**
 * Each run with a suite that was asked for before `until` and hadn't ended by `since`, first to last: so those that had workers, or waited, as the time began are in it (cl-rp1/862#13).
 * It only reads: it makes no record where there's none, and changes nothing.
 */
export type RecordedRuns = (between: Between) => RunsRead;
