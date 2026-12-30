import { readFileSync } from "node:fs";
import type { FilePath } from "dalbo-facts";
import { type StoreConfig, storeConfigSchema } from "#shared-test/index.ts";

/** Each store by itself in the config at `path`: the stores together have no version. With no test's own import, since a killed dalbo loads it too. */
type Alone = Exclude<StoreConfig["stores"][number], { readonly type: "parity" }>;
export const storesAlone = (path: FilePath): readonly Alone[] => {
  const { stores } = storeConfigSchema.parse(JSON.parse(readFileSync(path, "utf8")));
  return stores.filter((entry) => entry.type !== "parity");
};
