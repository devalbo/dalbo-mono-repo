import { shownWords } from "dalbo-brands";
import type { Context, FilePath } from "../adapters/ports.ts";
import { type CliWord, cliWordSchema, type Handler, PASSED, UNABLE } from "./args.ts";
import { SLICE_HANDLERS, USAGE } from "./sliceCli.ts";

/** Each command's handler, by the word that names it. */
const HANDLERS: ReadonlyMap<CliWord, Handler> = new Map(
  Object.entries(SLICE_HANDLERS).map(([name, handler]) => [cliWordSchema.parse(name), handler]),
);

/**
 * dalbo's command line, for slice-001: the slice commands, the relay and `help`. A command that
 * isn't here prints the usage and exits 2; `help` prints it and exits 0.
 */
export const runCli = (ctx: Context, args: readonly CliWord[], cwd: FilePath): Promise<number> => {
  const [name, ...rest] = args;
  const handler = name === undefined ? undefined : HANDLERS.get(name);
  if (handler === undefined) {
    ctx.print(shownWords(USAGE));
    return Promise.resolve(name === "help" ? PASSED : UNABLE);
  }
  return handler(ctx, rest, cwd);
};
