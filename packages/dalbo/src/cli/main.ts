import { shownWords } from "dalbo-brands";
import type { Context, FilePath } from "../adapters/ports.ts";
import { nodeFits } from "../commands/nodeVersion.ts";
import { type CliWord, cliWordSchema, type Handler, PASSED, refuse, UNABLE } from "./args.ts";
import { FACTS_HANDLERS } from "./factsCli.ts";
import { INIT_HANDLERS } from "./initCli.ts";
import { SLICE_HANDLERS, USAGE } from "./sliceCli.ts";

/** Each command's handler, by the word that names it. */
const HANDLERS: ReadonlyMap<CliWord, Handler> = new Map(
  Object.entries({ ...SLICE_HANDLERS, ...FACTS_HANDLERS, ...INIT_HANDLERS }).map(
    ([name, handler]) => [cliWordSchema.parse(name), handler],
  ),
);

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
  const [name, ...rest] = args;
  const handler = name === undefined ? undefined : HANDLERS.get(name);
  if (handler === undefined) {
    ctx.print(shownWords(USAGE));
    return name === "help" ? PASSED : UNABLE;
  }
  const fits = await nodeFits(ctx, cwd);
  return fits.success ? handler(ctx, rest, cwd) : refuse(ctx, fits.error);
};
