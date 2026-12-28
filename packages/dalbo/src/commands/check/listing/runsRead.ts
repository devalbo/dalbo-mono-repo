import { message, text } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { type FilePath, whyOf } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type CheckLogs, checkLogsIn } from "#src/commands/check/checkLogs.ts";
import type { LogRead, RunsAsked } from "#src/commands/check/dalboCheck.contract.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { rootOf, storeFolderOf } from "#src/commands/storeAccess.ts";
import { machineNameOf } from "#src/recording/conditions.ts";
import { type CheckSeen, checksSeen } from "./checksSeen.ts";
import { endFound, type EndPorts } from "./endFound.ts";
import { reportReadIn } from "./reportRead.ts";
import { type LoggedOf, type RunSeen, runsSeenIn } from "./runsIn.ts";

/** `dalbo runs`, read (slice-003a4, Design 12): by the two logs, and a report for an end that isn't in them. No store is opened. */

/** How many a list has, newest first. */
const LISTED = 20;

export interface RunsSeen {
  readonly is: "list";
  readonly runs: readonly RunSeen[];
  /** How many there are of what was asked, these among them. */
  readonly inAll: LogRead["unreadable"];
  readonly unreadable: LogRead["unreadable"];
}
export interface OneRunSeen {
  readonly is: "one";
  readonly run: RunSeen;
  readonly stages: readonly LoggedOf<"stage">[];
  readonly checks: readonly CheckSeen[];
  readonly unreadable: LogRead["unreadable"];
}

const isAsked =
  ({ run, commit, agent }: RunsAsked) =>
  ({ listed }: RunSeen): ReturnType<typeof Boolean> =>
    [run ?? listed.run, commit ?? listed.commit, agent ?? listed.who].join(" ") ===
    [listed.run, listed.commit, listed.who].join(" ");

const portsOf = async (ctx: Context, root: FilePath) => {
  const folder = await storeFolderOf(ctx, root);
  const ends: EndPorts = {
    machineName: machineNameOf(ctx.env),
    bootedAt: ctx.checks.bootedAt(),
    running: ctx.processes.running,
    reportOf: (run) => reportReadIn(ctx.files, folder, run),
  };
  return { ends, logs: checkLogsIn(folder, ctx.checks.adds, ctx.files) };
};

const listSeen = async (
  ends: EndPorts,
  { lines, unreadable }: LogRead,
  asked: RunsAsked,
): Promise<RunsSeen> => {
  const all = runsSeenIn(lines).filter(isAsked(asked));
  const runs = await Promise.all(all.slice(0, LISTED).map((run) => endFound(ends, run)));
  return { is: "list", runs, inAll: all.length, unreadable };
};

const oneSeen = async (
  logs: CheckLogs,
  { lines, unreadable }: LogRead,
  run: RunSeen,
): Promise<OneRunSeen> => {
  const results = await logs.checks();
  const { run: id } = run.listed;
  return {
    is: "one",
    run,
    stages: lines.flatMap((line) => (line.is === "stage" && line.run === id ? [line] : [])),
    checks: checksSeen(results.lines, id),
    unreadable: unreadable + results.unreadable,
  };
};

const readAt = async (
  ctx: Context,
  root: FilePath,
  asked: RunsAsked,
): Promise<CommandResult<RunsSeen | OneRunSeen>> => {
  const { ends, logs } = await portsOf(ctx, root);
  const log = await logs.runs();
  const list = await listSeen(ends, log, asked);
  if (asked.run === null) return succeeded(list);
  const [run] = list.runs;
  if (run === undefined)
    return failed("RUN_NOT_FOUND", message`no run ${text(asked.run)} in this computer's log`);
  const one = await oneSeen(logs, log, run);
  return succeeded(one);
};

export const readRuns = async (
  ctx: Context,
  cwd: FilePath,
  asked: RunsAsked,
): Promise<CommandResult<RunsSeen | OneRunSeen>> => {
  const root = await rootOf(ctx, cwd);
  if (!root.success) return root;
  try {
    return await readAt(ctx, root.data, asked);
  } catch (error) {
    return failed("RUNS_UNREADABLE", shownWords(`the log of runs can't be read: ${whyOf(error)}`));
  }
};
