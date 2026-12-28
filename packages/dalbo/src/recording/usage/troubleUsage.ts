import { type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { rootOf } from "#src/commands/storeAccess.ts";
import { addedUp } from "#src/recording/trouble/addedUp.ts";
import type {
  Report,
  TroubleAddedUp,
  TroubleRow,
} from "#src/recording/trouble/trouble.contract.ts";
import { troubleFolderOf } from "#src/recording/trouble/watch/ending.ts";
import { type Column, tableOf } from "./table.ts";
import type { UsageAsked } from "./usage.ts";

/**
 * `dalbo usage --trouble` (slice-033d, Design 10): the reports dalbo has left on this computer, added up by trouble and command. It reads those files and
 * opens no store, so it works while the store is stuck.
 */

/** Whether a report's one of those asked for; one that can't be read is, since nobody can say it isn't. */
const isAsked = (report: Report | null, { command, agent }: UsageAsked): boolean =>
  report === null ||
  ((command === null || report.command === command) &&
    (agent === null || report.clanker === agent));

export const readTrouble = async (
  ctx: Context,
  from: FilePath,
  asked: UsageAsked,
): Promise<CommandResult<TroubleAddedUp>> => {
  const root = await rootOf(ctx, from);
  if (!root.success) return root;
  const folder = await troubleFolderOf(ctx, root.data);
  const reports = await ctx.troubleReports?.(folder).all(asked.since);
  const chosen = [...(reports ?? [])].filter(([, report]) => isAsked(report, asked));
  return succeeded(addedUp(new Map(chosen)));
};

const COLUMNS: readonly Column<TroubleRow>[] = [
  { head: "trouble", cell: ({ trouble }) => trouble, flush: "left" },
  { head: "command", cell: ({ command }) => command, flush: "left" },
  { head: "reports", cell: ({ reports }) => reports.toString(), flush: "right" },
  { head: "longest", cell: ({ longestMs }) => `${longestMs} ms`, flush: "right" },
  { head: "held most by", cell: ({ heldMost }) => heldMost ?? "-", flush: "left" },
  { head: "with", cell: ({ heldMostBy }) => heldMostBy ?? "-", flush: "left" },
  { head: "the worst", cell: ({ worst }) => worst, flush: "left" },
];

const notReadLine = (notRead: TroubleAddedUp["notRead"]): readonly ShownWords[] =>
  notRead === 0 ? [] : [shownWords(`dalbo: ${notRead} not read: half written, or a newer dalbo's`)];

/** How it's to be said: whole, as JSON, or as a table. */
interface SaidAs {
  readonly json: boolean;
}

/** The table, a line a trouble and command, and how many reports couldn't be read; or all of it, as JSON. */
export const renderTrouble = (added: TroubleAddedUp, { json }: SaidAs): ShownWords => {
  if (json) return shownWords(JSON.stringify(added, null, 2));
  const { rows, notRead } = added;
  const table = rows.length === 0 ? "dalbo: no trouble reported" : tableOf(COLUMNS, rows);
  return shownWords([table, ...notReadLine(notRead)].join("\n"));
};
