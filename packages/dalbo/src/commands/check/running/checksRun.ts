import type { FilePath, Pid, Timestamp } from "dalbo-facts";
import { toolArgSchema } from "#src/adapters/ports.ts";
import type { ProgramNamed } from "#src/commands/check/beforehand/program.ts";
import {
  type AsksTree,
  hasMoved,
  type TreeSeen,
  treeSeen,
} from "#src/commands/check/beforehand/whereRun.ts";
import type { CheckLogs } from "#src/commands/check/checkLogs.ts";
import { reportStartSchema } from "#src/commands/check/dalboCheck.contract.ts";
import type { StartsChecks } from "#src/commands/check/checkPorts.ts";
import { type Exited, followed, type ProgramRun } from "#src/commands/check/followed.ts";
import {
  type NotRecorded,
  recorderOf,
  type RunEnd,
  type RunOver,
  type RunStart,
} from "./recorded.ts";
import type { RunReport } from "./runReport.ts";

/** The checks run and recorded as they go (slice-003a4, Designs 2 to 4). Whatever can't be recorded, they're run, and their exit is the answer. */

/** The program to be started, at its worktree's root. */
export interface ToStart extends ProgramNamed {
  readonly root: FilePath;
}

/** Where a run is recorded, and what it was as it began. */
export interface ToRecord {
  readonly start: RunStart;
  readonly logs: CheckLogs;
  readonly report: RunReport;
}

export interface RunPorts {
  readonly starts: StartsChecks;
  readonly workingFolder: AsksTree;
  readonly now: () => Timestamp;
  /** This dalbo's own. */
  readonly process: Pid;
  readonly waits: ProgramRun["waits"];
}

/** How it ended, and what of it isn't recorded. */
export interface RunCame extends Pick<RunOver, "leftOut" | "stoodOn" | "not"> {
  readonly exited: Exited;
  /** Null where nobody could be told how it went. */
  readonly how: RunOver["how"] | null;
}

/** The run with nothing kept of it, and why. */
export const runUnrecorded = async (
  { starts }: Pick<RunPorts, "starts">,
  { tool, args, root }: ToStart,
  why: NotRecorded["why"],
): Promise<RunCame> => {
  const exited = await starts(tool, args, root);
  return { exited, how: null, leftOut: null, stoodOn: null, not: [{ part: "start", why }] };
};

/** Whether anything moved. Where git can't say, it's taken to have: nobody saw that it hadn't. */
const movedSince = async (
  { workingFolder }: RunPorts,
  root: FilePath,
  began: TreeSeen,
): Promise<RunEnd["treeMoved"]> => {
  try {
    const ended = await treeSeen(workingFolder, root);
    return hasMoved(began, ended);
  } catch {
    return true;
  }
};

const TOLD_IN = toolArgSchema.parse("--told-in");

export const runRecordedIn = async (
  ports: RunPorts,
  toStart: ToStart,
  { start, logs, report }: ToRecord,
): Promise<RunCame> => {
  const { tool, args, root } = toStart;
  const { startedCommand } = start;
  const { process } = ports;
  const why = await report.begins(
    reportStartSchema.parse({ worktreeAt: root, startedCommand, process }),
  );
  if (why !== null) return runUnrecorded(ports, toStart, why);
  const recorder = recorderOf(logs, start, ports.now);
  const ends = ports.starts(tool, [...args, TOLD_IN, toolArgSchema.parse(report.toldIn)], root);
  const exited = await followed({ ends, readTold: report.told, waits: ports.waits }, recorder.told);
  const treeMoved = await movedSince(ports, root, start);
  await report.ends({ exited, treeMoved });
  const over = await recorder.ended({ exited, treeMoved });
  return { exited, ...over };
};
