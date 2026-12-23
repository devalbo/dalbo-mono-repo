import type { Facts } from "../../src/adapters/ports.ts";
import { jsonPathSchema } from "../../src/facts/json/fileOps.ts";
import { jsonRootSchema } from "../../src/facts/json/jsonFiles.ts";
import { jsonBuiltAt } from "../../src/facts/layout/make.ts";
import { madeStoreOf } from "../../src/facts/layout/version.ts";
import type { JsonStorage } from "./json/jsonStores.ts";

/**
 * The fake importing port given the JSON store's part (slice-012c, item 166): the store built apart
 * holds a JSON store at a root of its own in `storage`, its `store/` moved to the root given once
 * done, as `importingInto` does on disk.
 */
export const importingIn = <F extends Pick<Facts, "importing">>(
  facts: F,
  storage: JsonStorage,
): F => ({
  ...facts,
  importing: async (folder, json) => {
    const importing = await facts.importing(folder, null);
    if (json === null) return importing;
    const built = jsonRootSchema.parse(`${importing.store.folder}/json`);
    return {
      ...importing,
      store: madeStoreOf(importing.store.folder, jsonBuiltAt(built, json.version)),
      done: async () => {
        for (const [path, text] of storage.files) {
          if (!path.startsWith(`${built}/store/`)) continue;
          storage.files.delete(path);
          storage.files.set(jsonPathSchema.parse(`${json.root}${path.slice(built.length)}`), text);
        }
        await importing.done();
      },
    };
  },
});
