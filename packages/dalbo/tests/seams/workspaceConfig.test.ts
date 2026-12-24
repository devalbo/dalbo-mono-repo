import { chmod } from "node:fs/promises";
import { fileTextSchema, storeFolderSchema } from "dalbo-facts";
import { type FileOps, jsonPathSchema, type JsonRoot, jsonRootSchema } from "dalbo-store-json";
import { memoryFileOps } from "dalbo-store-json/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { nodeConfigFiles } from "../../src/adapters/node/configFiles.ts";
import { nodeFileOps } from "../../src/adapters/node/fileOps.ts";
import type { ConfigFiles } from "../../src/workspace/configPorts.ts";
import { FEATURE_FLAGS } from "../../src/workspace/sections/featureFlags.ts";
import { configFilesAt, ConfigInvalid, configOver } from "../../src/workspace/workspaceConfig.ts";
import { configFilesOver } from "../helpers/jsonStores.ts";

/**
 * The workspace's config over its two files (slices 012f and 043), held to one set of cases on Node's and in the memory
 * the unit cases use: `config.json` read again each time, and its last right copy kept in the store's folder.
 */

interface Place {
  readonly ops: FileOps;
  readonly files: ConfigFiles;
  readonly root: JsonRoot;
}
const memory = (): Place => {
  const { ops } = memoryFileOps();
  return { ops, files: configFilesOver(ops), root: jsonRootSchema.parse("/repo/records") };
};
const WAYS: readonly (readonly [string, () => Place])[] = [
  [
    "Node's files, in a folder of its own",
    () => ({
      ops: nodeFileOps,
      files: nodeConfigFiles,
      root: jsonRootSchema.parse(tempFolder("dalbo-seams-config-")),
    }),
  ],
  ["the memory fake", memory],
];

const flag = (messagePages: unknown) => JSON.stringify({ featureFlags: { messagePages } });

/** The config there, what it said, and its file written or removed. */
const opened = ({ ops, files, root }: Place) => {
  const said: string[] = [];
  const place = { root, folder: storeFolderSchema.parse(`${root}/stores`) };
  const at = configFilesAt(place);
  const config = configOver(files, (words) => {
    said.push(JSON.stringify(words));
  })(place);
  const path = jsonPathSchema.parse(at.file);
  return {
    said,
    write: (text: string) => ops.writeWhole(path, fileTextSchema.parse(text)),
    remove: () => ops.remove(path),
    backup: () => ops.read(jsonPathSchema.parse(at.backup)),
    pages: async () => (await config.read(FEATURE_FLAGS)).messagePages,
  };
};

describe.each(WAYS)("the workspace's config, over %s", (_way, make) => {
  it("is as shipped with no file, and keeps no copy", async () => {
    const { pages, backup, said } = opened(make());
    expect([await pages(), await backup(), said]).toEqual([true, null, []]);
  });

  it("is read as it's changed, its last right copy in force once it's wrong or gone, and said", async () => {
    const { write, remove, pages, backup, said } = opened(make());
    await write(flag(false));
    expect([await pages(), await backup()]).toEqual([false, flag(false)]);
    await write(flag(true));
    expect([await pages(), await backup(), said]).toEqual([true, flag(true), []]);
    await write(flag(false));
    await pages();
    await write(flag("maybe"));
    expect([await pages(), await backup()]).toEqual([false, flag(false)]);
    await remove();
    expect([await pages(), said.length]).toEqual([false, 2]);
    await write("{}");
    expect([await pages(), await backup(), said.length]).toEqual([true, "{}", 2]);
  });

  it.each([
    ["not JSON", "{ messagePages: off"],
    ["a flag of the wrong type", flag("maybe")],
    ["a flag it doesn't know", JSON.stringify({ featureFlags: { somethingElse: true } })],
  ])("refuses one that's wrong from the first, %s, and keeps no copy", async (_case, text) => {
    const { write, pages, backup } = opened(make());
    await write(text);
    await expect(pages()).rejects.toBeInstanceOf(ConfigInvalid);
    expect(await backup()).toBeNull();
  });
});

describe("Node's files alone", () => {
  it("say one that can't be read, and leave nothing behind a copy that can't be written", async () => {
    const root = jsonRootSchema.parse(tempFolder("dalbo-seams-config-"));
    const { file, backup } = configFilesAt({ root, folder: storeFolderSchema.parse(root) });
    await nodeFileOps.writeWhole(jsonPathSchema.parse(`${file}/inside`), fileTextSchema.parse(""));
    const found = await nodeConfigFiles.found(file);
    expect(found).toMatchObject({ is: "not-read", why: expect.stringContaining("EISDIR") });
    await chmod(root, 0o500);
    try {
      const read = await nodeConfigFiles.found(backup);
      expect(read).toEqual({ is: "absent" });
    } finally {
      await chmod(root, 0o700);
    }
  });
});
