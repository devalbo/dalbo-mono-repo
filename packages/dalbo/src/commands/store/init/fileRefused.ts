import { lineBreak, message, value } from "@optique/core/message";
import type { StoreFolder } from "dalbo-facts";
import { listHeldTo, ONE_DATABASE } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, failed, faulted } from "#src/commands/result.ts";
import { movedAside } from "#src/commands/signed/setAside.ts";
import { NEWER_ADVICE } from "#src/commands/store/refusals.ts";
import { filesOf, inFolderOf } from "#src/commands/store/refusing/keptWhere.ts";
import type { Listed } from "#src/facts/layout/setUp.ts";

/** A store `init` found, with no config, whose own list can't be read, or holds a migration this dalbo doesn't know; null where it can be kept. */
export const fileRefused = async (
  ctx: Context,
  { store, found }: Listed,
  folder: StoreFolder,
): Promise<CommandResult<never> | null> => {
  const differs = found === null ? null : listHeldTo(found, ctx.facts.known);
  if (differs?.is === "unreadable") {
    const kept = await inFolderOf(ctx, folder, store);
    const { file, beside } = await filesOf(ctx, folder, kept);
    return faulted(
      "STORE_UNREADABLE",
      message`${value(file)} isn't a SQLite database: ${differs.why}${lineBreak()}${movedAside([file, ...beside], ctx.now())}`,
      { stores: [store], problem: differs.problem, where: ONE_DATABASE, writing: null },
    );
  }
  return differs?.is === "diverged"
    ? failed(
        "STORE_DIVERGED",
        message`the store at ${value(folder)} is from a dalbo this one doesn't know: its migration ${differs.unknown}${lineBreak()}${NEWER_ADVICE}`,
      )
    : null;
};
