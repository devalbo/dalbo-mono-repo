import { shownWords } from "dalbo-brands";
import { type FilePath, whyOf } from "dalbo-facts";
import { type Context, toolArgSchema } from "#src/adapters/ports.ts";
import { notStarted } from "#src/commands/check/beforehand/asked.ts";
import type { RunAsked } from "#src/commands/check/beforehand/runStart.ts";
import { toRunAt, type WordsTyped } from "#src/commands/check/beforehand/toRun.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { rootOf } from "#src/commands/storeAccess.ts";
import type { RunCame } from "./checksRun.ts";
import { runAndKept } from "./runAndKept.ts";

/** `dalbo check` (slice-003a4): the repo's own program for its checks, asked for what was typed, run, and recorded where it can be. No store is opened. */

export interface ChecksTyped extends WordsTyped, Pick<RunAsked, "author"> {}

export const checksRunFor = async (
  ctx: Context,
  cwd: FilePath,
  { author, ...typed }: ChecksTyped,
): Promise<CommandResult<RunCame>> => {
  const found = await rootOf(ctx, cwd);
  if (!found.success) return found;
  const root = found.data;
  const toRun = await toRunAt(ctx, root, typed);
  if (!toRun.success) return toRun;
  const { tool, args, before } = toRun.data;
  const words = [toolArgSchema.parse(tool), ...args];
  try {
    const came = await runAndKept(ctx, { tool, args, root }, { root, cwd, before, author, words });
    return succeeded(came);
  } catch (error) {
    return notStarted(shownWords(whyOf(error)));
  }
};
