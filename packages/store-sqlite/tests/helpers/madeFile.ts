import { DALBO_SQLITE, makeSqliteStore, type SqliteFile } from "#src/sqliteStore.ts";
import { NODE_TIMING, scratchFolder } from "dalbo-facts/shared-test";
import { type StoreFolder, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { sqliteIn } from "../../shared-test/sqliteIn.ts";

/** A SQLite store's file, in a folder of its own that goes when the test ends. */

/** Where it goes: nothing's there yet. */
const unmadeFile = (): SqliteFile => sqliteIn(scratchFolder().folder);

/** The file made, as `dalbo init` makes it, and holding no fact. */
const madeFile = (): SqliteFile => {
  const file = unmadeFile();
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return file;
};

/** Where it is, or would be, in a store's folder. */
const fileIn = (folder: StoreFolder): SqliteFile => sqliteIn(folder);

/** An empty folder for a store, and where its file goes. */
export interface Place {
  readonly folder: StoreFolder;
  readonly file: SqliteFile;
}
const emptyPlace = (): Place => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  return { folder, file: sqliteIn(folder) };
};

export { emptyPlace, fileIn, unmadeFile, madeFile };
