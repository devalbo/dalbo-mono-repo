import { message, text } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { type FilePath, whyOf } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { RunsAsked } from "#src/commands/check/runsListed.contract.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { rootOf } from "#src/commands/storeAccess.ts";
import { portsOf } from "./endPorts.ts";
import { listSeen, type OneRunSeen, oneSeen, type RunsSeen } from "./runsSeen.ts";

/** `dalbo runs`, read (slice-003a4, Design 12): by the two logs, and a report for an end that isn't in them. No store is opened. */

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
