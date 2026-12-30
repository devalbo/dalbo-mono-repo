import { shownWords } from "dalbo-brands";
import { agentSchema, type FactId, filePathSchema, type HeldStore } from "dalbo-facts";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import { StoreUnreadableError, type Unreadable } from "dalbo-store-interface";
import type { FakeLayout, FakeLayoutOptions } from "#tests/helpers/fakeLayout.ts";
import { listOf } from "#tests/helpers/storeConfigs.ts";
import { backupOf, backupsOf, MADE_AT } from "./fakeBackups.ts";

/** An author's Evolu database that can't be read. */
const EVOLU_FAILED: Unreadable = {
  store: "evolu",
  folder: filePathSchema.parse("/store/dalbo-db-evolu"),
  failed: { is: "database", author: agentSchema.parse("cl-albo1"), files: [] },
  errcode: null,
};

/** What `store` fails with as it's brought up, where the test says that it does. */
export const failureOf = (
  { migrateFails }: Pick<FakeLayoutOptions, "migrateFails">,
  store: HeldStore,
): Error | null => {
  if (migrateFails !== store) return null;
  return store === "evolu"
    ? new StoreUnreadableError(EVOLU_FAILED, shownWords("database is locked"))
    : new Error("no such table: slice");
};

/** What a run that stopped kept of its rewrite, and that it's taken away. */
const fakeRewriteFiles = (
  { rewriteLeft }: FakeLayoutOptions,
  layout: FakeLayout,
): FolderPorts["rewriteFiles"] => ({
  left: () => Promise.resolve(rewriteLeft ?? { is: "none" }),
  keep: () => Promise.resolve(),
  forget: (_folder, store) => {
    if (rewriteLeft !== undefined)
      layout.migrated.push(shownWords(`took away what a stopped run kept of ${store}`));
    return Promise.resolve();
  },
});

/** `facts migrate`'s ports: a backup made, the store brought up, the backups listed. */
export const fakeMigrate = (
  options: FakeLayoutOptions,
  layout: FakeLayout,
): Pick<FolderPorts, "backUp" | "backups" | "stoppedBackup" | "bringUp" | "rewriteFiles"> => {
  const times = [...(options.backupsThere ?? [])];
  return {
    backUp: (_folder, of) => {
      if (options.migrateFails === "backUp") return Promise.reject(new Error("no space left"));
      layout.migrated.push(shownWords(`backed up ${of.store}`));
      times.push(MADE_AT);
      return Promise.resolve(backupOf(of.store, MADE_AT));
    },
    backups: (_folder, of) => Promise.resolve(backupsOf(of.store, times, options)),
    stoppedBackup: () => Promise.resolve(options.stoppedBackup ?? null),
    rewriteFiles: fakeRewriteFiles(options, layout),
    bringUp: (_folder, store, { by, kept, rowsFrom }) => {
      const failed = failureOf(options, store);
      if (failed !== null) return Promise.reject(failed);
      const stopped = kept === null ? "" : `, what ${by.runner}'s stopped run kept with it`;
      const from = rowsFrom === null ? stopped : `, its old rows from ${rowsFrom}`;
      layout.migrated.push(shownWords(`brought up ${store}${from}`));
      if (store === "sqlite") layout.seen = { ...layout.seen, list: listOf(VERSION_1) };
      const authors = options.evoluAuthors ?? [agentSchema.parse("devalbo")];
      const ids = options.rewritten ?? new Map<FactId, FactId>();
      return Promise.resolve({ authors: store === "evolu" ? authors : [], ids });
    },
  };
};
