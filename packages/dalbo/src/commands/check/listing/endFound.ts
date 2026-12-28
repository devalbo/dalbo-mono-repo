import type { MachineName, Timestamp } from "dalbo-facts";
import type { Processes } from "#src/adapters/ports.ts";
import type { RunLogged } from "#src/commands/check/dalboCheck.contract.ts";
import type { RunListed } from "#src/commands/check/runsListed.contract.ts";
import { howToldEnded } from "#src/commands/check/howItEnded.ts";
import { shownBy } from "./standsOn.ts";
import type { ReportRead } from "./reportRead.ts";
import { type RunSeen, treeAt } from "./runsIn.ts";

/** What became of a run whose end isn't in the log (slice-003a4, Designs 4 and 5): it's going still, it ended and that couldn't be added, or it never ended. */

export interface EndPorts {
  readonly machineName: MachineName;
  readonly bootedAt: Timestamp;
  readonly running: Processes["running"];
  /** The log's, for the run that one with nothing to run stands on. */
  readonly lines: readonly RunLogged[];
  readonly reportOf: (run: RunListed["run"]) => ReportRead;
}

/**
 * Its process is looked for first, and its end after: so one that ends between the two is seen to have ended, and never taken for one that didn't. One that's
 * still there with its end written is about to add it to the log.
 */
const byItsReport = async (
  { bootedAt, running, lines, reportOf }: EndPorts,
  { listed, began }: RunSeen,
): Promise<RunListed> => {
  const report = reportOf(listed.run);
  const start = await report.start();
  if (start === null) return listed;
  const isSinceBoot = Date.parse(began.at) >= Date.parse(bootedAt);
  const isThere = await running(start.process);
  const end = await report.end();
  if (end === null)
    return { ...listed, how: { is: isSinceBoot && isThere ? "running" : "never-ended" } };
  const told = await report.told();
  const how = shownBy(howToldEnded(end.exited, told), lines);
  return { ...listed, how, tree: treeAt(began, end), endRecorded: isSinceBoot && isThere };
};

/** `run`, with what its report and its process say where the log has no end. One from another computer stays as the log has it: its processes can't be seen from here. */
export const endFound = async (ports: EndPorts, run: RunSeen): Promise<RunSeen> => {
  const isAsSaid = run.listed.endRecorded || run.began.machineName !== ports.machineName;
  if (isAsSaid) return run;
  const listed = await byItsReport(ports, run);
  return { ...run, listed };
};
