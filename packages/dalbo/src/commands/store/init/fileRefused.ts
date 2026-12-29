import { lineBreak, message, value } from "@optique/core/message";
import { filePathSchema, STORE_FILES, type StoreFolder } from "dalbo-facts";
import { type ListFound, listHeldTo } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, failed, faulted } from "#src/commands/result.ts";
import { SQLITES } from "#src/commands/signed/faultWhere.ts";
import { movedAside } from "#src/commands/signed/setAside.ts";
import { NEWER_ADVICE } from "#src/commands/store/refusals.ts";
import { besideIn } from "#src/commands/store/refusing/verdictRefused.ts";

/** A SQLite file `init` found, with no config, that can't be read, or holds a migration this dalbo doesn't know; null where it can be kept. */
export const fileRefused = async (
  ctx: Context,
  found: ListFound,
  folder: StoreFolder,
): Promise<CommandResult<never> | null> => {
  const differs = listHeldTo(found, ctx.facts.known);
  if (differs?.is === "unreadable") {
    const file = filePathSchema.parse(`${folder}/${STORE_FILES.sqlite}`);
    const beside = await besideIn(ctx, folder);
    return faulted(
      "STORE_UNREADABLE",
      message`${value(file)} isn't a SQLite database: ${differs.why}${lineBreak()}${movedAside([file, ...beside], ctx.now())}`,
      { stores: ["sqlite"], problem: differs.problem, where: SQLITES, writing: null },
    );
  }
  return differs?.is === "diverged"
    ? failed(
        "STORE_DIVERGED",
        message`the store at ${value(folder)} is from a dalbo this one doesn't know: its migration ${differs.unknown}${lineBreak()}${NEWER_ADVICE}`,
      )
    : null;
};
