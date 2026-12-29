import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { type ShownWords, shownWordsSchema } from "dalbo-brands";
import { type FilePath, type HeldStore, JSONL_FS } from "dalbo-facts";
import { jsonFilesAt, lineOf, logOf, placedSchema } from "dalbo-store-json";
import { jsonRootIn, storeFolderIn } from "#tests/helpers/realStores.ts";
import { leavesEvolu } from "./leavesEvolu.ts";
import { leavesSqlite } from "./leavesSqlite.ts";
import { type Leaves, leftCalled, type OlderRow } from "./rows.ts";

/** Each store as the older dalbo made it (slice-062d). */

/** The JSON store's lines, in the logs they go in. */
const leavesJson: Leaves = (top, rows) => {
  const files = jsonFilesAt(jsonRootIn(top));
  for (const { id, author, fact } of rows) {
    const path = files.at(logOf(placedSchema.parse(fact)));
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, lineOf({ ...fact, id, author }), { flag: "a" });
  }
  return Promise.resolve();
};

const LEAVES: Readonly<Record<HeldStore, Leaves>> = {
  sqlite: leavesSqlite,
  evolu: leavesEvolu,
  [JSONL_FS]: leavesJson,
};

/** The store in `top` made, and these rows in it. */
const leavesStore = async (
  top: FilePath,
  store: HeldStore,
  rows: readonly OlderRow[],
): Promise<void> => {
  mkdirSync(storeFolderIn(top), { recursive: true });
  await LEAVES[store](top, rows);
};

/** What this process is sent the name of left there, and then an end to it: Evolu keeps one alive 3 s more, once its store is closed. */
export const leavesWhatItsSent = async (top: FilePath, store: HeldStore): Promise<never> => {
  const left = await new Promise<ShownWords>((resolve) => {
    process.once("message", (raw) => {
      resolve(shownWordsSchema.parse(raw));
    });
  });
  await leavesStore(top, store, leftCalled(left));
  process.exit(0);
};
