import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type FilePath, filePathSchema, type StoreFolder } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { type JudgedStore, judgedStoreOf, parityOver } from "#shared-test/index.ts";
import { judgedAt } from "#tests/helpers/storeFiles.ts";
import { freshFolder, JSON_CHOICE, realFacts, trioAt } from "./given.ts";

/** Three real stores, and SQLite's list made to differ from its config's (slice-062, Design 3). */

/** SQLite's list without its newest. */
export const listShortened = (folder: StoreFolder): void => {
  using db = new DatabaseSync(sqliteIn(folder));
  db.exec("DELETE FROM __drizzle_migrations WHERE id = (SELECT max(id) FROM __drizzle_migrations)");
};

/** Where the three are, and how they're judged: all of them, and SQLite and Evolu alone. */
interface TrioStopped {
  readonly folder: StoreFolder;
  readonly root: FilePath;
  readonly judged: JudgedStore;
  readonly pair: JudgedStore;
}

/** The three with a fact in each, and a write to the JSON store that stopped. */
export const trioWithJournal = async (): Promise<TrioStopped> => {
  const folder = freshFolder();
  const pair = await judgedAt(folder);
  const root = filePathSchema.parse(join(folder, "..", "records-trio"));
  const judged = judgedStoreOf(folder, { is: "current" }, trioAt(root));
  await using trio = await parityOver(realFacts()).open(judged, { ...JSON_CHOICE, kind: "parity" });
  await trio.write([sliceAddedFact()]);
  appendFileSync(join(root, "store", "journal.jsonl"), "a write that stopped\n");
  return { folder, root, judged, pair };
};
