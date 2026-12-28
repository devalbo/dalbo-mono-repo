import { StoreListDiffersError } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { storeIdSchema } from "#src/facts/layout/config.ts";
import { versionFound } from "#src/facts/layout/version.ts";
import { bodyError, closeErrorOf } from "#src/facts/parity/bodyError.ts";
import { configIn, type JudgedWhere } from "#src/commands/store/judged.ts";
import { refused } from "./verdictRefused.ts";
import { closedAfter, notSetUp } from "#src/commands/store/refusals.ts";

/** A store refused by its own list, whichever step of a command met it (slice-062). */

const SQLITE_ID = storeIdSchema.parse("sqlite");

/**
 * `run`, a store whose own list isn't this dalbo's refused as Design 4's table has it (slice-062): found as SQLite was opened, read or
 * written, so nothing was. The config's read again, for which store it is and what else there is to fill it from.
 */
export const listRefused = async <T>(
  ctx: Context,
  where: JudgedWhere,
  run: () => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  try {
    return await run();
  } catch (error) {
    const own = bodyError(error);
    if (!(own instanceof StoreListDiffersError)) throw error;
    const read = await ctx.facts.configOf(where.folder);
    const config = configIn(read, where.folder, where.repo);
    if (!config.success) return config;
    if (config.data === null) return notSetUp(["sqlite"], where);
    const version = versionFound(SQLITE_ID, own.differs);
    const refusal = await refused(ctx, version, config.data, where);
    return refusal.success ? refusal : closedAfter(refusal, closeErrorOf(error));
  }
};
