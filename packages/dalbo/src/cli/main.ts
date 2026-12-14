import { shownWords } from "dalbo-brands";
import type { Context, FilePath } from "../adapters/ports.ts";
import { nodeFits } from "../commands/nodeVersion.ts";
import { refuse, UNABLE, unread } from "./args.ts";
import type { CliWord } from "./words.ts";
import { HANDLERS } from "./commands.ts";
import { USAGE } from "./sliceCli.ts";

/**
 * dalbo's command line, for slice-001: the slice commands, the relay and `help`. A command that
 * isn't here prints the usage and exits 2; `help` prints it and exits 0. A command runs only on a
 * Node the repo's `.nvmrc` allows (slice-002a1's plan, Design 6).
 */
export const runCli = async (
  ctx: Context,
  args: readonly CliWord[],
  cwd: FilePath,
): Promise<number> => {
  const [name] = args;
  const handler = name === undefined ? undefined : HANDLERS.get(name);
  if (handler === undefined) {
    // Words that name no command: the usage, kept as a run with no command's name (chosen 6).
    return unread(ctx, cwd, { words: args, usage: USAGE }, (inner) => {
      inner.print(shownWords(USAGE));
      return UNABLE;
    });
  }
  if (name === "help") {
    return handler(ctx, args, cwd);
  }
  const fits = await nodeFits(ctx, cwd);
  return fits.success ? handler(ctx, args, cwd) : refuse(ctx, fits.error);
};
