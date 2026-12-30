import {
  type DatabaseStore,
  filePathSchema,
  type HeldStore,
  JSONL_FS,
  STORE_FILES,
} from "dalbo-facts";
import { inStoreSchema } from "dalbo-store-interface";
import type { FolderStore, StoresAsked } from "#src/adapters/folderPorts.ts";
import type { Facts, FactsApart } from "#src/adapters/ports.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";

/** Each store of a folder by itself, with what it can do, so that whoever goes over them asks that, and never which it is (slice-062h, Design 8; software principle 21). */

/** What each is made and opened by. */
type By = Pick<FactsApart, "isThere" | "make" | "makeJson" | "open" | "everyRow">;

const inFolder = (
  file: (typeof STORE_FILES)[DatabaseStore],
  beside: readonly ("-wal" | "-shm")[],
): FolderStore["keptAt"] => ({
  is: "in-the-folder",
  file: inStoreSchema.parse(file),
  beside: beside.map((end) => inStoreSchema.parse(`${file}${end}`)),
});

/** Where it's kept, and who may copy a row into it: each author's facts are in a database of their own in Evolu's. */
const kindOf = (
  store: HeldStore,
  { jsonRoot }: JudgedStore,
): Pick<FolderStore, "keptAt" | "copiedBy"> => {
  if (store === JSONL_FS)
    return {
      keptAt: { is: "at-a-root", root: filePathSchema.parse(jsonRoot) },
      copiedBy: "anybody",
    };
  return store === "sqlite"
    ? { keptAt: inFolder(STORE_FILES.sqlite, ["-wal", "-shm"]), copiedBy: "anybody" }
    : { keptAt: inFolder(STORE_FILES.evolu, []), copiedBy: "its-author" };
};

const keepingOf = (
  facts: By,
  store: HeldStore,
  { judged, me, ...as }: StoresAsked,
): FolderStore["keeping"] => {
  const opened: FolderStore["keeping"]["opened"] = (author) =>
    facts.open(judged, { ...as, kind: store, author });
  const isThere = (): boolean => facts.isThere(judged, store);
  return store === JSONL_FS
    ? {
        isThere,
        madeFor: async () => {
          await facts.makeJson(judged);
        },
        opened,
        everyRow: () => opened(me),
      }
    : {
        isThere,
        madeFor: (author) => facts.make(judged.folder, store, author),
        opened,
        everyRow: () => facts.everyRow(judged, store),
      };
};

/** Those the judged config holds, in its order, over whatever makes and opens each. */
export const storesBy =
  (facts: By): Facts["storesOf"] =>
  (asked) =>
    asked.judged.holds.map((store) => ({
      store,
      ...kindOf(store, asked.judged),
      keeping: keepingOf(facts, store, asked),
    }));
