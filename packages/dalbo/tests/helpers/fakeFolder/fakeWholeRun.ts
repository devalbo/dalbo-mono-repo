import { shownWords } from "dalbo-brands";
import { type HeldStore, heldStoreSchema } from "dalbo-facts";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { listOf } from "#tests/helpers/storeConfigs.ts";
import { takesAnything } from "dalbo-store-interface";
import { WORDS } from "#tests/helpers/fakeFolder/storeWords.ts";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import type { MigrateLeft } from "#src/facts/migrating/migrateKept.ts";
import { failureOf } from "#tests/helpers/fakeFolder/fakeMigrate.ts";
import type { FakeLayout, FakeLayoutOptions } from "#tests/helpers/fakeLayout.ts";

/** What a run of `facts migrate` over every store is given, in memory (slice-062h, Design 3). */

/** A store with no rows, there where the folder has it; what's done to it goes in `migrated`. */
const emptyStore = (
  store: HeldStore,
  layout: FakeLayout,
  options: FakeLayoutOptions,
): StoreToMigrate => ({
  store,
  words: WORDS[store],
  copiedBy: store === heldStoreSchema.enum.evolu ? "its-author" : "anybody",
  keeping: {
    ...takesAnything,
    isThere: () => layout.seen[store] === "there",
    broughtUp: () => {
      const failed = failureOf(options, store);
      if (failed !== null) return Promise.reject(failed);
      layout.migrated.push(shownWords(`brought up ${store}`));
      if (store === "sqlite") layout.seen = { ...layout.seen, list: listOf(VERSION_1) };
      return Promise.resolve([]);
    },
    rewritten: () => {
      layout.migrated.push(shownWords(`gave ${store} what it lacked`));
      return Promise.resolve([]);
    },
  },
  rowsFound: () => Promise.resolve([]),
});

const NOTHING_KEPT: MigrateLeft = { is: "none" };

/** The stores, and the file a run keeps, which is there from when it's kept till it's taken away. */
export const fakeWholeRun = (
  options: FakeLayoutOptions,
  layout: FakeLayout,
): Pick<FolderPorts, "storesToMigrate" | "migrateFile"> => {
  const { toMigrate, migrateLeft } = options;
  const file = new Set<MigrateLeft>(migrateLeft === undefined ? [] : [migrateLeft]);
  return {
    storesToMigrate:
      toMigrate ?? (({ holds }) => holds.map((store) => emptyStore(store, layout, options))),
    migrateFile: {
      left: () => {
        const [left = NOTHING_KEPT] = file;
        return Promise.resolve(left);
      },
      keep: (_folder, kept) => {
        layout.migrated.push(shownWords("kept what each is brought to"));
        file.clear();
        file.add({ is: "left", kept });
        return Promise.resolve();
      },
      forget: () => {
        layout.migrated.push(shownWords("took away what was kept"));
        file.clear();
        return Promise.resolve();
      },
    },
  };
};
