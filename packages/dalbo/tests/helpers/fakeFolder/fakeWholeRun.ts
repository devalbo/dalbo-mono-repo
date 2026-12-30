import { shownWords } from "dalbo-brands";
import { type HeldStore, heldStoreSchema } from "dalbo-facts";
import { takesAnything } from "dalbo-store-interface";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import type { MigrateLeft } from "#src/facts/migrating/migrateKept.ts";
import type { FakeLayout, FakeLayoutOptions } from "#tests/helpers/fakeLayout.ts";

/** What a run of `facts migrate` over every store is given, in memory (slice-062h, Design 3). */

/** A store with no rows, there where the folder has it; what's done to it goes in `migrated`. */
const emptyStore = (store: HeldStore, { seen, migrated }: FakeLayout): StoreToMigrate => ({
  store,
  copiedBy: store === heldStoreSchema.enum.evolu ? "its-author" : "anybody",
  keeping: {
    ...takesAnything,
    isThere: () => seen[store] === "there",
    broughtUp: () => {
      migrated.push(shownWords(`brought up ${store}`));
      return Promise.resolve([]);
    },
    rewritten: () => {
      migrated.push(shownWords(`gave ${store} what it lacked`));
      return Promise.resolve([]);
    },
  },
  rowsFound: () => Promise.resolve([]),
});

const NOTHING_KEPT: MigrateLeft = { is: "none" };

/** The stores, and the file a run keeps, which is there from when it's kept till it's taken away. */
export const fakeWholeRun = (
  { toMigrate, migrateLeft }: FakeLayoutOptions,
  layout: FakeLayout,
): Pick<FolderPorts, "storesToMigrate" | "migrateFile"> => {
  const file = new Set<MigrateLeft>(migrateLeft === undefined ? [] : [migrateLeft]);
  return {
    storesToMigrate: toMigrate ?? (({ holds }) => holds.map((store) => emptyStore(store, layout))),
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
