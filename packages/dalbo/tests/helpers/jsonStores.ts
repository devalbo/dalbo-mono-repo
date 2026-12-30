import { type FileOps, jsonPathSchema } from "dalbo-store-json";
import { type StoreFolder, whyOf, type JsonRoot } from "dalbo-facts";
import type { StoreChoice } from "#src/adapters/folderPorts.ts";
import {
  jsonStorageOf,
  type JsonStorage,
  memoryFileOps,
  type OpenedJson,
  type PagesGiven,
  pagePortsOf,
} from "dalbo-store-json/shared-test";
import { PAGES } from "#src/pages/pagesMade.ts";
import { leftWords } from "#src/pages/templates/leftWords.ts";
import { configFileFoundSchema } from "#src/workspace/config.contract.ts";
import type { ConfigAt, ConfigFiles } from "#src/workspace/configPorts.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { configOver } from "#src/workspace/workspaceConfig.ts";
import { fileTextSchema } from "dalbo-facts";

/** The JSON store in memory as dalbo opens it, with dalbo's pages and the workspace's config (slices 031b and 043). */

/** The time every file in memory was last written, for a backup's age. */
export const WRITTEN_AT = "2026-12-23T18:20:00.000Z";

/** The config's two files, through the store's file operations. */
export const configFilesOver = (ops: Pick<FileOps, "read" | "writeWhole">): ConfigFiles => ({
  found: async (path) => {
    try {
      const text = await ops.read(jsonPathSchema.parse(path));
      return configFileFoundSchema.parse(
        text === null ? { is: "absent" } : { is: "text", text, writtenAt: WRITTEN_AT },
      );
    } catch (thrown) {
      return configFileFoundSchema.parse({ is: "not-read", why: whyOf(thrown) });
    }
  },
  keep: (path, text) => ops.writeWhole(jsonPathSchema.parse(path), fileTextSchema.parse(text)),
});

/** A storage's own config, what it says kept with the rest the storage said. */
export const configIn = ({ files, say }: JsonStorage): ConfigAt => {
  const { ops } = memoryFileOps(files, new Set());
  return configOver(configFilesOver(ops), say);
};

export const DALBOS: PagesGiven = {
  pages: PAGES,
  leftWords,
  flags:
    (ops, { root, lockFolder }, say) =>
    () =>
      configOver(configFilesOver(ops), say)({ root, folder: lockFolder }).read(FEATURE_FLAGS),
};
export const jsonStorage = () => jsonStorageOf(DALBOS);
export const pagePortsOver = pagePortsOf(DALBOS);

/** Where a JSON store is, as its folder was judged: its root, and the folder whose lock it takes. */
interface JsonAt {
  readonly recordsFolder: JsonRoot | null;
  readonly folder: StoreFolder;
}

/** The JSON store in memory, at the root judged, under the judged folder's lock (slice-003a3). */
export const jsonOpened = (
  json: JsonStorage,
  judged: JsonAt,
  { author, held, stillCurrent }: Pick<StoreChoice, "author" | "held" | "stillCurrent">,
): Promise<OpenedJson> => {
  const root = judged.recordsFolder;
  return root === null
    ? Promise.reject(new Error("the fake opens the JSON store only at a judged root"))
    : json.open(author, { held, stillCurrent, at: { root, lockFolder: judged.folder } });
};
