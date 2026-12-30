import {
  type HeldStore,
  type JsonRoot,
  jsonRootSchema,
  JSONL_FS,
  type LockTiming,
  namedOnce,
} from "dalbo-facts";
import type { FolderPorts, MigrateAsked } from "#src/adapters/folderPorts.ts";
import { shownWords } from "dalbo-brands";
import type {
  EvoluKeepings,
  ListKeepingIn,
  PagesKeeping,
  StoreToMigrate,
  StoreWords,
} from "#src/facts/layout/keeping.ts";
import { migrateFileFor } from "./migrateFile.ts";
import { checkedLinesIn, checkedRowsIn, withColumnsLeft } from "#src/facts/migrating/readOld.ts";

/** Each store of a folder as `facts migrate` goes over it, whatever its version (slice-062h, Design 3), so that the run never asks which it is. */

/** What each is looked after by. */
interface Migrating extends Pick<EvoluKeepings, "olderEvoluIn"> {
  readonly sqliteIn: ListKeepingIn;
  /** The JSON store at that root, under the hold the run has. */
  readonly jsonAt: (root: JsonRoot) => PagesKeeping;
}

interface Timed {
  readonly timing: LockTiming;
}

const WORDS: Readonly<Record<HeldStore, StoreWords>> = {
  sqlite: { bringingUp: shownWords("sqlite's migrations"), was: "file" },
  evolu: { bringingUp: shownWords("evolu's databases"), was: "folder" },
  [JSONL_FS]: { bringingUp: shownWords("the JSON store's logs"), was: "folder" },
};

/** The JSON store at `root`: each of its lines checked as it's read. */
export const jsonToMigrate = (root: JsonRoot, jsonAt: Migrating["jsonAt"]): StoreToMigrate => {
  const keeping = jsonAt(root);
  return {
    store: JSONL_FS,
    words: WORDS[JSONL_FS],
    copiedBy: "anybody",
    keeping,
    rowsFound: () => checkedLinesIn(keeping, { store: JSONL_FS, root }),
  };
};

export const storesToMigrate = (
  { folder, holds, recordsFolder }: Omit<MigrateAsked, "held">,
  { sqliteIn, olderEvoluIn, jsonAt }: Migrating,
): readonly StoreToMigrate[] =>
  holds.map((store) => {
    if (store === JSONL_FS) return jsonToMigrate(jsonRootSchema.parse(recordsFolder), jsonAt);
    const isOwn = store === "evolu";
    const keeping = isOwn ? withColumnsLeft(olderEvoluIn(folder)) : sqliteIn(folder);
    return {
      store,
      words: WORDS[store],
      copiedBy: isOwn ? "its-author" : "anybody",
      keeping,
      rowsFound: () => checkedRowsIn(keeping),
    };
  });

/** Each step waits where nothing can look meanwhile, so who has the lock is looked at once, as it's refused (slice-033d1). */
const namedAsRefused = (
  { keeping, rowsFound, ...one }: StoreToMigrate,
  timing: LockTiming,
): StoreToMigrate => ({
  ...one,
  rowsFound: () => namedOnce(timing, rowsFound),
  keeping: {
    isThere: () => keeping.isThere(),
    cantTake: (runner, rows) => keeping.cantTake(runner, rows),
    broughtUp: () => namedOnce(timing, () => keeping.broughtUp()),
    rewritten: (rewriting) => namedOnce(timing, () => keeping.rewritten(rewriting)),
  },
});

/** What a run over every store is given: the JSON store at its root, the stores, and the file that says what they're brought to. */
export const wholeRunBy = (
  { jsonIn, timing, ...by }: Omit<Migrating, "jsonAt"> & Pick<FolderPorts, "jsonIn"> & Timed,
  known: Parameters<typeof migrateFileFor>[0],
): Pick<FolderPorts, "jsonIn" | "storesToMigrate" | "migrateFile"> => ({
  jsonIn,
  storesToMigrate: ({ held, ...asked }) =>
    storesToMigrate(asked, { ...by, jsonAt: (root) => jsonIn(asked.folder, root, held) }).map(
      (one) => namedAsRefused(one, timing),
    ),
  migrateFile: migrateFileFor(known),
});
