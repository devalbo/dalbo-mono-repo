import { existsSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, type HeldStore, JSONL_FS, STORE_FILES } from "dalbo-facts";
import { expect } from "vitest";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { setStore } from "#tests/helpers/sets/setStore.ts";

const HELD: readonly HeldStore[] = ["sqlite", "evolu", JSONL_FS];

/**
 * A scenario's `folder` holds only the set's stores (cl-rp1's 5a; slice-003a3's H2): none the set hasn't,
 * the JSON store's logs at the root among them; so a set whose store didn't reach dalbo fails. Not
 * that each is there: a scenario may set up none.
 */
export const expectSetStores = (folder: FilePath): void => {
  const store = storeOf(folder);
  const kind = setStore();
  const has = (each: HeldStore): boolean => kind === each || kind === "all-together";
  expect(
    {
      sqlite: existsSync(join(store, STORE_FILES.sqlite)),
      evolu: existsSync(join(store, STORE_FILES.evolu)),
      [JSONL_FS]: existsSync(logsOf(folder)),
    },
    `the ${kind} set opened another store, or not its own`,
  ).toMatchObject(
    Object.fromEntries(HELD.filter((each) => !has(each)).map((each) => [each, false])),
  );
};
