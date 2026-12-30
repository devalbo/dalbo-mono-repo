import { filePathSchema, timestampSchema } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type RunAsked, startSeen } from "#src/commands/check/beforehand/runStart.ts";
import { checkLogsIn } from "#src/commands/check/checkLogs.ts";
import {
  type RunCame,
  type RunPorts,
  runRecordedIn,
  runUnrecorded,
  type ToStart,
} from "./checksRun.ts";
import { REPORTS, runReportIn } from "./runReport.ts";

/** The checks run where this command is, kept in the store's folder where they can be, and the reports there that are old taken away (slice-003a4, Designs 3, 4 and 11). */

/** How long a run's report is kept (Design 11). */
const REPORT_DAYS = 30;

const nowOf = (ctx: Context) => timestampSchema.parse(new Date(ctx.now()).toISOString());

const reportsFrom = (ctx: Context) => {
  const from = new Date(ctx.now());
  from.setUTCDate(from.getUTCDate() - REPORT_DAYS);
  return timestampSchema.parse(from.toISOString());
};

export const runAndKept = async (
  ctx: Context,
  toStart: ToStart,
  asked: RunAsked,
): Promise<RunCame> => {
  const { starts, adds, waits, clears } = ctx.checks;
  const ports: RunPorts = {
    starts,
    waits,
    workingFolder: ctx.workingFolder,
    now: () => nowOf(ctx),
    process: ctx.processes.pid,
  };
  const seen = await startSeen(ctx, asked);
  if (seen.is === "not") return runUnrecorded(ports, toStart, seen.why);
  const { start, folder } = seen;
  const came = await runRecordedIn(ports, toStart, {
    start,
    logs: checkLogsIn(folder, adds, ctx.files),
    report: runReportIn(ctx.files, folder, start.run),
  });
  await clears(filePathSchema.parse(`${folder}/${REPORTS}`), reportsFrom(ctx));
  return came;
};
