import { MADE_UP_ROWS as ROWS, pagesMade, jsonStorage, jsonStorageWith } from "./madeUp.ts";
import { agentSchema } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { type PagePath, pagePathSchema } from "dalbo-store-interface";
import { jsonFilesAt, type JsonPath, jsonPathSchema } from "dalbo-store-json";
import { expect } from "vitest";
import { JSON_ROOT, type JsonStorage, logged } from "#shared-test/index.ts";

/** A JSON store with the made-up rows in its logs, and nothing rendered yet: what the tests of its own pages start from. */

export const AUTHOR = agentSchema.parse("cl-vk7");
export const FILES = jsonFilesAt(JSON_ROOT);
export const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const MADE = pagesMade(ROWS);
export const PATHS = MADE.map(({ page }) => page);
export const FIRST = PATHS[0] ?? expect.fail("no page made");

/** A slice added after the render, and its page. */
export const LATE_FACT = sliceAddedFact({ sliceId: "slice-050" });
export const LATE = { ...LATE_FACT, id: idOf(LATE_FACT, AUTHOR), author: AUTHOR };
export const LATE_PAGE = pagePathSchema.parse("slices/slice-050/slice.md");

/** A storage as `made` gives it, its logs holding the made-up rows. */
const holdingIn = (made: () => JsonStorage): JsonStorage => {
  const storage = made();
  logged(storage.files, ROWS);
  return storage;
};
export const holding = (): JsonStorage => holdingIn(jsonStorage);
/** The same, its messages' pages off. */
export const holdingNoMessagePages = (): JsonStorage => holdingIn(() => jsonStorageWith(false));

/** What a file is put in. */
interface Files {
  readonly files: Pick<JsonStorage["files"], "set">;
}
export const nameStale = ({ files }: Files, page: PagePath): void => {
  files.set(FILES.pagesStale, `{"page":"${page}"}\n`);
};
