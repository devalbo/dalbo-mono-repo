import { filePathSchema, type HeldStore, JSONL_FS } from "dalbo-facts";
import type { FolderStore, StoresAsked } from "#src/adapters/folderPorts.ts";
import type { Facts, FactsApart } from "#src/adapters/ports.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { IN_FOLDER_AT } from "./inFolder.ts";

/** Each store of a folder by itself, with what it can do, so that whoever goes over them asks that, and never which it is (slice-062h, Design 8; software principle 21). */

/** What each is made and opened by. */
type By = Pick<FactsApart, "isThere" | "make" | "makeJson" | "open" | "everyRow">;

/** Where it's kept, and who may copy a row into it: each author's facts are in a database of their own in Evolu's. */
const kindOf = (
  store: HeldStore,
  { recordsFolder }: JudgedStore,
): Pick<FolderStore, "keptAt" | "copiedBy"> => {
  if (store === JSONL_FS)
    return {
      keptAt: { is: "at-a-root", root: filePathSchema.parse(recordsFolder) },
      copiedBy: "anybody",
    };
  return { keptAt: IN_FOLDER_AT[store], copiedBy: store === "evolu" ? "its-author" : "anybody" };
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
