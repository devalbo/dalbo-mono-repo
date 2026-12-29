import type { Inferred, ShownWords } from "dalbo-brands";
import type { Agent, DatabaseStore, FilePath } from "dalbo-facts";
import type { sqliteNumberSchema } from "#src/storeProblem.ts";

/** What of a store can't be opened, read or made (slice-033d2, Design 7): Evolu's as it was built, for any store that has an author's rows apart (slice-062b, Design 9). */

/** An author's database that's there: its file, then those kept beside it that are there too, which are moved with it or not at all. */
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
/** Which it was. What's to be done is another thing for each, and a secret is never to be moved. */
export type StoreFailed = DatabaseFailed | MakingFailed | SecretFailed | FolderFailed;

/** Which store's, in what folder, and SQLite's number where it has one. */
export interface Unreadable {
  readonly store: DatabaseStore;
  readonly folder: FilePath;
  readonly failed: StoreFailed;
  readonly errcode: Inferred<typeof sqliteNumberSchema> | null;
}

/** Thrown by the store itself, in its own words; `dalbo` words what a person reads. */
export class StoreUnreadableError extends Error implements Unreadable {
  override readonly name = "StoreUnreadableError";
  readonly store: DatabaseStore;
  readonly folder: FilePath;
  readonly failed: StoreFailed;
  readonly errcode: Unreadable["errcode"];

  constructor({ store, folder, failed, errcode }: Unreadable, said: ShownWords, cause?: Error) {
    super(said, cause === undefined ? {} : { cause });
    this.store = store;
    this.folder = folder;
    this.failed = failed;
    this.errcode = errcode;
  }
}
