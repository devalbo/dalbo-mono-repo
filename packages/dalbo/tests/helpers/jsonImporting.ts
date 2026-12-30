import { jsonRootSchema } from "dalbo-facts";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { jsonPathSchema } from "dalbo-store-json";
import { jsonBuiltAt } from "#src/facts/layout/make.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import type { JsonStorage } from "dalbo-store-json/shared-test";
import { fakeJsonIn } from "#tests/helpers/fakeFolder/fakeJson.ts";
import type { fakeLayout, FakeLayoutOptions, LayoutPorts } from "./fakeLayout.ts";

/**
 * The fake importing port given the JSON store's part (slice-012c, item 166): the store built apart
 * holds a JSON store at a root of its own in `storage`, its `store/` moved to the root given once
 * done, as `importingInto` does on disk.
 */
const importingIn = (
  facts: Pick<Facts, "importing">,
  storage: JsonStorage,
): Pick<Facts, "importing"> => ({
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

/** The fake folder's ports, with the JSON store's among them, over `storage`. */
export const withJson = (
  { facts, layout }: Pick<ReturnType<typeof fakeLayout>, "facts" | "layout">,
  options: FakeLayoutOptions,
  storage: JsonStorage,
): Pick<Facts, LayoutPorts> => ({
  ...facts,
  ...importingIn(facts, storage),
  jsonIn: fakeJsonIn(storage, options, layout),
});
