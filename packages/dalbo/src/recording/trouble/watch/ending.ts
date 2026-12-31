import { shownWords } from "dalbo-brands";
import { type CommandName, type FilePath, filePathSchema, whyOf } from "dalbo-facts";
import { join } from "node:path";
import type { Context } from "#src/adapters/ports.ts";
import { findRoot } from "#src/commands/repoRoot.ts";
import { storeFolderOf } from "#src/commands/storeAccess.ts";
import { dalboVersionOf, NO_VERSION } from "#src/recording/conditions.ts";
import type {
  Kept,
  Report,
  Trouble,
  TroubleReports,
} from "#src/recording/trouble/trouble.contract.ts";
import type { WentThrough } from "./cameTo.ts";
import type { TroublePorts } from "./troublePorts.ts";

/** A run's report made, and kept in the repo's own folder (slice-033d, Design 6). A report that can't be kept says why, and changes nothing. */

/** Which run: where, its command, and what it's watched by. */
export interface Watched {
  readonly ctx: Context;
  readonly ports: TroublePorts;
  readonly cwd: FilePath;
  readonly command: CommandName;
}

/** What's reported of it, one trouble at least. */
interface Telling extends Pick<Report, "at" | "firstToldAt" | "ended"> {
  readonly went: WentThrough;
  readonly troubles: readonly Trouble[];
}

export const reportOf = async (
  { ctx, ports, command }: Watched,
  { went, troubles, ...told }: Telling,
): Promise<Report> => {
  const { tookMs, waits, holds, outside, outsideInNoStepMs, worked } = went;
  const dalbo = await dalboVersionOf(ctx).catch(() => NO_VERSION);
  return {
    ...told,
    ...ports.me,
    command,
    dalbo,
    troubles: [...troubles],
    tookMs,
    waits,
    holds,
    outside,
    outsideInNoStepMs,
    computer: { ...ports.computer(), diskWriteMs: null },
    worked,
  };
};

/** Where a repo's reports are: `trouble/`, in dalbo's own folder for it. */
export const troubleFolderOf = async (ctx: Context, root: FilePath): Promise<FilePath> => {
  const folder = await storeFolderOf(ctx, root);
  return filePathSchema.parse(join(folder, "trouble"));
};

/** The reports of the repo at or above where it's run. A test's store has its own, in no repo. */
export const reportsOf = async ({ ctx, ports, cwd }: Watched): Promise<TroubleReports> => {
  const found = await findRoot(ctx, cwd);
  const folder = await troubleFolderOf(ctx, found ?? cwd);
  return ports.reportsIn(folder);
};

export const kept = async (watched: Watched, report: Report): Promise<Kept> => {
  try {
    const reports = await reportsOf(watched);
    return await reports.keep(report);
  } catch (error) {
    return { is: "not-written", why: shownWords(whyOf(error)) };
  }
};
