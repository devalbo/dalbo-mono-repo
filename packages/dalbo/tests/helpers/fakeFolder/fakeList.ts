import { STORE_FILES, type StoreFolder } from "dalbo-facts";
import {
  type ListFound,
  listHeldTo,
  type Migration,
  StoreListDiffersError,
} from "dalbo-store-interface";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import { type FolderSeen, listOf } from "#tests/helpers/storeConfigs.ts";

/** SQLite's own list in the fake folder, and the fake SQLite held to it as the real one is (slice-062, Design 2). */

/** The folder, SQLite's own list what its config says again. */
export const unlisted = ({ list: _was, ...seen }: FolderSeen): FolderSeen => seen;

/** SQLite's own list in a folder: as the test says, else what the config says of it, or this dalbo's where there's no config. */
export const listIn = (
  { config, sqlite, list }: FolderSeen,
  known: readonly Migration[],
): ListFound => {
  if (sqlite === "absent") return { is: "no-file" };
  if (list !== undefined) return list;
  const entries = config.is === "read" ? config.config.stores : [];
  const said = entries.flatMap((each) => (each.type === "sqlite" ? [each.version.name] : [])).at(0);
  const last = known.findIndex(({ name }) => name === said);
  return listOf(last === -1 ? known : known.slice(0, last + 1));
};

/** Which folder a store is in, as it was judged. */
interface Where {
  readonly folder: StoreFolder;
}
/** SQLite's own list, read, and this dalbo's. */
interface Listing {
  readonly inFolder: FolderPorts["inFolder"];
  readonly known: readonly Migration[];
}

/** What a store that keeps no list says of it. */
const NO_LIST = Promise.resolve(null);

/** SQLite's list in the store folder held to this dalbo's; one being built apart is this dalbo's own. */
export const heldIn =
  ({ inFolder, known }: Listing) =>
  async ({ folder }: Where): Promise<void> => {
    if ([STORE_FILES.filling, STORE_FILES.importing].some((name) => folder.endsWith(name))) return;
    const lists = await Promise.all(
      inFolder(folder).map(({ list }) => list?.listFound() ?? NO_LIST),
    );
    for (const found of lists) {
      const differs = found === null ? null : listHeldTo(found, known);
      if (differs !== null) throw new StoreListDiffersError("sqlite", differs);
    }
  };
