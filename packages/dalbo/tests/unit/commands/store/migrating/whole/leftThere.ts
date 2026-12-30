import { heldStoreSchema, type OldRow, timestampSchema } from "dalbo-facts";
import { takesAnything } from "dalbo-store-interface";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { WORDS } from "#tests/helpers/fakeFolder/storeWords.ts";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import { type Backup, backupTimeSchema } from "#src/facts/layout/backup.ts";
import type { KeptRun } from "#src/facts/migrating/migrateKept.ts";
import { backupOf, MADE_AT } from "#tests/helpers/fakeFolder/fakeBackups.ts";
import { ALBO1, OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { listOf } from "#tests/helpers/storeConfigs.ts";
import { SQLITE_OLDER } from "#tests/unit/commands/store/migrating/storesBehind.ts";

/** What runs of `facts migrate` that stopped have left, for the tests of the next (slice-062h, Design 3). */

export const { sqlite: SQLITE, evolu: EVOLU } = heldStoreSchema.enum;
const versionAt = (at: Parameters<typeof VERSION_1.at>[0]): KeptRun["migration"] => {
  const migration = VERSION_1.at(at);
  if (migration === undefined) throw new Error("version 1 has five migrations");
  return migration.name;
};
export const FOURTH = versionAt(3);
export const LAST = versionAt(4);

/** What a run by cl-albo1 kept as it brought both to `version`. */
export const keptTo = (version: KeptRun["migration"]): KeptRun => ({
  ...REWRITER,
  runner: ALBO1,
  at: timestampSchema.parse("2026-12-30T17:20:00.000Z"),
  to: [
    { store: SQLITE, version },
    { store: EVOLU, version },
  ],
  lost: [],
  rows: OLD_MESSAGES.map((row) => ({ row, in: [SQLITE] })),
});
export const KEPT = keptTo(LAST);

const nobody = () => Promise.resolve([]);
/** Each store as a run goes over it, with `rows` in it wherever it is. */
export const withRows =
  (rows: () => Promise<readonly OldRow[]>): FolderPorts["storesToMigrate"] =>
  ({ holds }) =>
    holds.map((store) => ({
      store,
      words: WORDS[store],
      copiedBy: "anybody",
      keeping: { ...takesAnything, isThere: () => true, broughtUp: nobody, rewritten: nobody },
      rowsFound: rows,
    }));
export const BACKUP: Backup = {
  path: backupOf(SQLITE, MADE_AT),
  time: backupTimeSchema.parse(MADE_AT),
  version: null,
  bytes: 4096,
};
/** SQLite's file past its config, as a run that stopped leaves it. */
export const PAST = { ...SQLITE_OLDER, list: listOf(VERSION_1) };
