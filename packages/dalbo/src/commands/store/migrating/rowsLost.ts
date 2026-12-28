import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { STORE_FILES } from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import { suggested } from "#src/catalog/said.ts";
import { type CommandResult, failed } from "#src/commands/result.ts";
import { storesOf } from "#src/commands/store/refusals.ts";
import type { BringUp } from "./standing.ts";
import type { Under } from "./under.ts";

/** SQLite's file past its config, and no backup of the run that left it so: the old rows may be gone, and it's said rather than passed over (slice-062, Design 6). */

/** The migrations the stopped run added: past the config's, and not still to add. */
const addedPast = ({ ctx }: Under, { missing }: BringUp, config: Migration) => {
  const names = ctx.facts.known.map(({ name }) => name);
  return names.slice(names.indexOf(config.name) + 1).filter((name) => !missing.includes(name));
};

export const rowsLost = (under: Under, todo: BringUp, config: Migration): CommandResult<never> => {
  const { set, where } = under;
  const file = `${where.folder}/${STORE_FILES.sqlite}`;
  const added = addedPast(under, todo, config).join(", ");
  const found = message`${value(file)} is past ${STORE_FILES.config}: a run that stopped added ${added}, and no backup of that run's is there, so rows may be missing from it`;
  const advice =
    storesOf(set).length === 1
      ? message`nothing was changed: it's the one store there is, so put back what you have of it from before that run`
      : message`nothing was changed: bring the other stores up, move that file aside with its -wal and -shm, then fill it from them: ${commandLine(suggested("facts copy", [], where.asMe))}`;
  return failed("MIGRATE_FAILED", message`${found}${lineBreak()}${advice}`);
};
