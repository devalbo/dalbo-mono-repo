import { type DatabaseStore, STORE_FILES, type StoreFolder } from "dalbo-facts";
import { inStoreSchema, type KeepsItsList } from "dalbo-store-interface";
import type { InFolder } from "#src/adapters/folderPorts.ts";
import type { Facts } from "#src/adapters/ports.ts";

/** The stores a folder may keep in itself, each with its file, its own list and what a backup of it holds (slice-062h, Design 8): asked where there may be no config yet. */

const inIt = (
  file: (typeof STORE_FILES)[DatabaseStore],
  beside: readonly ("-wal" | "-shm")[],
): InFolder["keptAt"] => ({
  is: "in-the-folder",
  file: inStoreSchema.parse(file),
  beside: beside.map((end) => inStoreSchema.parse(`${file}${end}`)),
});

/** Where each is kept, and what SQLite keeps beside its file. */
export const IN_FOLDER_AT: Readonly<Record<DatabaseStore, InFolder["keptAt"]>> = {
  sqlite: inIt(STORE_FILES.sqlite, ["-wal", "-shm"]),
  evolu: inIt(STORE_FILES.evolu, []),
};

/** Them, over whatever reads the list of the one that keeps its own. */
export const inFolderBy =
  (listed: (folder: StoreFolder) => Pick<KeepsItsList, "listFound">): Facts["inFolder"] =>
  (folder) => [
    {
      store: "sqlite",
      keptAt: IN_FOLDER_AT.sqlite,
      backup: { holds: "its-facts" },
      list: listed(folder),
    },
    {
      store: "evolu",
      keptAt: IN_FOLDER_AT.evolu,
      backup: { holds: "its-secrets" },
      list: null,
    },
  ];
