import type { Agent } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandError, CommandResult } from "#src/commands/result.ts";

/** A store's fault told to whatever watches the command, as it's refused (slice-033d, Design 3): its code, and the row it was over, `me` the author of one still being written. */
export const faultTold = (
  ctx: Pick<Context, "storeFault">,
  { code, row }: Pick<CommandError, "code" | "row">,
  me: Agent | null,
): void => {
  if (code !== "STORE_PARITY" && code !== "STORE_WRITE_FAILED") return;
  const author = row?.author ?? me;
  ctx.storeFault?.(code, row === undefined || author === null ? null : { ...row, author });
};

/** A store that can't be read, told as any command is refused for it, a file of SQLite's or a JSON store's log: no row was got, so none is said. */
export const unreadableTold = (
  ctx: Pick<Context, "storeFault">,
  code: CommandError["code"],
): void => {
  if (code === "STORE_UNREADABLE") ctx.storeFault?.(code, null);
};

/** `refused` as it was, told. */
export const toldOf = <R extends CommandResult<never>>(
  ctx: Pick<Context, "storeFault">,
  refused: R,
  me: Agent,
): R => {
  if (!refused.success) faultTold(ctx, refused.error, me);
  return refused;
};
