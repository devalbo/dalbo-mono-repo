import type { FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type CheckLogs, checkLogsIn } from "#src/commands/check/checkLogs.ts";
import { storeFolderOf } from "#src/commands/storeAccess.ts";
import { machineNameOf } from "#src/recording/conditions.ts";
import type { EndPorts } from "./endFound.ts";
import { reportReadIn } from "./reportRead.ts";

/** What `dalbo runs` reads by (slice-003a4, Design 12): the two logs, and what this computer says of a run with no end in them. */

/** What an end is found by, but for the log's lines. */
export type EndsBy = Omit<EndPorts, "lines">;

interface RunsFrom {
  readonly ends: EndsBy;
  readonly logs: CheckLogs;
}

export const portsOf = async (ctx: Context, root: FilePath): Promise<RunsFrom> => {
  const folder = await storeFolderOf(ctx, root);
  const ends: EndsBy = {
    machineName: machineNameOf(ctx.env),
    bootedAt: ctx.checks.bootedAt(),
    running: ctx.processes.running,
    reportOf: (run) => reportReadIn(ctx.files, folder, run),
  };
  return { ends, logs: checkLogsIn(folder, ctx.checks.adds, ctx.files) };
};
