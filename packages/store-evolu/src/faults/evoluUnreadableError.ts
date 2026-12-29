import type { Agent, FilePath } from "dalbo-facts";
import type { EvoluFolder } from "#src/node/files.ts";
import { evoluWhy, type SqliteCode, sqliteNumberOf, type Thrown } from "./faultRead.ts";

/** An author's database that's there: its file, then those SQLite keeps beside it that are there too, which are moved with it or not at all. */
interface DatabaseFailed {
  readonly is: "database";
  readonly author: Agent;
  readonly files: readonly FilePath[];
}
/** An author's database that isn't there yet, and couldn't be made. */
interface MakingFailed {
  readonly is: "making";
  readonly author: Agent;
}
/** A secret databases are locked by: an author's, or everybody's, the group's, where `author` is null. */
interface SecretFailed {
  readonly is: "secret";
  readonly author: Agent | null;
  readonly file: FilePath;
}
/** The folder, which couldn't be listed. */
interface FolderFailed {
  readonly is: "folder";
}
/** What of Evolu's store failed (slice-033d2, Design 7). What's to be done is another thing for each, and a secret is never to be moved. */
export type EvoluFailed = DatabaseFailed | MakingFailed | SecretFailed | FolderFailed;

const saidOf = (failed: EvoluFailed, folder: EvoluFolder) => {
  switch (failed.is) {
    case "database":
      return `${failed.author}'s Evolu database in ${folder} can't be read`;
    case "making":
      return `${failed.author}'s Evolu database couldn't be made in ${folder}`;
    case "secret":
      return `${failed.file} can't be read`;
    case "folder":
      return `${folder} can't be listed`;
  }
};

/** What of an Evolu store can't be opened, read or made: which, and in what folder. */
export class EvoluUnreadableError extends Error {
  readonly folder: EvoluFolder;
  readonly failed: EvoluFailed;
  readonly errcode: SqliteCode | null;

  constructor(folder: EvoluFolder, failed: EvoluFailed, thrown: Thrown) {
    super(
      `${saidOf(failed, folder)}: ${evoluWhy(thrown)}`,
      thrown instanceof Error ? { cause: thrown } : {},
    );
    this.name = "EvoluUnreadableError";
    this.folder = folder;
    this.failed = failed;
    this.errcode = sqliteNumberOf(thrown);
  }
}
