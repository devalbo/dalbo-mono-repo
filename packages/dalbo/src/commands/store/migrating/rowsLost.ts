import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { STORE_FILES } from "dalbo-facts";
import type { Backup } from "#src/facts/layout/backup.ts";
import type { Stopped, WhoseRun } from "#src/facts/migrating/stoppedBackup.ts";
import { suggested } from "#src/catalog/said.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { filesOf, inFolderOf } from "#src/commands/store/refusing/keptWhere.ts";
import type { BringUp } from "./standing.ts";
import { tried } from "./broughtUpBy.ts";
import type { Under, UnderAll } from "./under.ts";

/** SQLite's file past its config, and no backup of the run that left it so: the old rows may be gone, and it's said rather than passed over (slice-062, Design 6). */

/** The migrations the stopped run added: past the config's, and not still to add. */
const addedPast = ({ ctx }: Pick<Under, "ctx">, { missing }: BringUp, config: Stopped["at"]) => {
  const names = ctx.facts.known.map(({ name }) => name);
  return names.slice(names.indexOf(config.name) + 1).filter((name) => !missing.includes(name));
};

const rowsLost = async (
  under: UnderAll,
  todo: BringUp,
  { at: config, of }: Pick<Stopped, "at" | "of">,
): Promise<CommandResult<never>> => {
  const { ctx, set, where } = under;
  const kept = await inFolderOf(ctx, where.folder, of.store);
  const { file } = await filesOf(ctx, where.folder, kept);
  const added = addedPast(under, todo, config).join(", ");
  const found = message`${value(file)} is past ${STORE_FILES.config}: a run that stopped added ${added}, and no backup of that run's is there, so rows may be missing from it`;
  const advice =
    set.stores.length === 1
      ? message`nothing was changed: it's the one store there is, so put back what you have of it from before that run`
      : message`nothing was changed: bring the other stores up, move that file aside with its -wal and -shm, then fill it from them: ${commandLine(suggested("facts copy", [], where.asMe))}`;
  return failed("MIGRATE_FAILED", message`${found}${lineBreak()}${advice}`);
};

/** The backup a stopped run made, where the file is past its config: refused where it isn't there, since the old rows may be gone; null where the file has them, or the stopped run kept them (slice-062b, Design 6). */
export const oldRowsIn = async (
  under: UnderAll,
  todo: BringUp,
  { kept, ...by }: WhoseRun,
): Promise<CommandResult<Backup | null>> => {
  if (kept !== null || todo.rowsFrom === "the-file") return succeeded(null);
  const { ctx, where } = under;
  const { backupAt: at } = todo.rowsFrom;
  const found = await tried("the backup a stopped run left", () =>
    ctx.facts.stoppedBackup(where.folder, { ...by, at }),
  );
  return found.success && found.data === null ? rowsLost(under, todo, { at, of: by.of }) : found;
};
