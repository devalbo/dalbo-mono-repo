import { envVar, lineBreak, message, metavar, valueSet } from "@optique/core/message";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import {
  BUILT_UNLESS_SAID,
  INIT_STORES,
  type InitStore,
  initStoreSchema,
} from "#src/facts/layout/config.ts";

/**
 * Which store `facts import` builds, in a folder with no config to name one by its id: `DALBO_STORE`
 * as a type, `parity` (both stores) unless it's set (slice-002a2, Design 1; devalbo: "yes,
 * DALBO_STORE env var is fine"), any of `init`'s five (slice-012c, item 166). Every other command reads it as an id of the config's (`entryFor`;
 * slice-003a3, part 4). A value it can't read is refused, naming the three.
 */
export const builtKindOf = (ctx: Context): CommandResult<InitStore> => {
  const set = ctx.env.store;
  if (set === null) {
    return succeeded(BUILT_UNLESS_SAID);
  }
  const read = initStoreSchema.safeParse(set);
  return read.success
    ? succeeded(read.data)
    : failed(
        "VALUE_INVALID",
        message`${envVar("DALBO_STORE")}: ${set} can't be read as ${metavar("STORE")}${lineBreak()}give ${valueSet([...INIT_STORES], { fallback: "", locale: "en", type: "disjunction" })}, or leave it unset for ${BUILT_UNLESS_SAID}`,
      );
};
