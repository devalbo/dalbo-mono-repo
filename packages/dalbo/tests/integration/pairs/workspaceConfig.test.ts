import { type ShownWords, shownWords } from "dalbo-brands";
import { fileTextSchema, storeFolderSchema, type JsonRoot, jsonRootSchema } from "dalbo-facts";
import { type FileOps, jsonPathSchema } from "dalbo-store-json";
import { memoryFileOps } from "dalbo-store-json/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { nodeConfigFiles } from "#src/adapters/node/configFiles.ts";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import type { ConfigFiles } from "#src/workspace/configPorts.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { configFilesAt, ConfigInvalid, configOver } from "#src/workspace/workspaceConfig.ts";
import { configFilesOver } from "#tests/helpers/jsonStores.ts";

/**
 * The workspace's config over its two files (slices 012f and 043), held to one set of cases on Node's and in the memory
 * the unit cases use: `config.json` read again each time, and its last right copy kept in the store's folder, never read in its place.
 */

interface Place {
  readonly ops: FileOps;
  readonly files: ConfigFiles;
  readonly root: JsonRoot;
}
const memory = (): Place => {
  const { ops } = memoryFileOps(new Map(), new Set());
  return { ops, files: configFilesOver(ops), root: jsonRootSchema.parse("/repo/records") };
};
const WAYS = [
  {
    over: "Node's files, in a folder of its own",
    make: (): Place => ({
      ops: nodeFileOps,
      files: nodeConfigFiles,
      root: jsonRootSchema.parse(tempFolder("dalbo-seams-config-")),
    }),
  },
  { over: "the memory fake", make: memory },
];

const flag = (messagePages: boolean | "maybe") =>
  JSON.stringify({ featureFlags: { messagePages } });

/** The config there, what it said, and its file written or removed. */
const opened = ({ ops, files, root }: Place) => {
  const said: ShownWords[] = [];
  const place = { root, folder: storeFolderSchema.parse(`${root}/stores`) };
  const at = configFilesAt(place);
  const config = configOver(files, (words) => {
    said.push(shownWords(JSON.stringify(words)));
  })(place);
  const path = jsonPathSchema.parse(at.file);
  const backup = () => ops.read(jsonPathSchema.parse(at.backup));
  const pages = async () => {
    const text = await config.read(FEATURE_FLAGS);
    return text.messagePages;
  };
  return {
    write: (text: z.input<typeof fileTextSchema>) =>
      ops.writeWhole(path, fileTextSchema.parse(text)),
    remove: () => ops.remove(path),
    backup,
    pages,
    /** The flag as it's read, then the copy kept, and what's been said by then. */
    seen: async () => {
      const isOn = await pages();
      const kept = await backup();
      return [isOn, kept, said];
    },
  };
};

describe.each(WAYS)(
  "the workspace's config, over $over",
  { tags: ["joins:config-files+their-fake"] },
  ({ make }) => {
    it("is as shipped with no file, and keeps no copy", async () => {
      // Arrange
      const { seen } = opened(make());

      // Act, Assert
      await expect(seen()).resolves.toStrictEqual([true, null, []]);
    });

    it("is read as it's changed, refused while it's wrong or gone, its last right copy kept as it was", async () => {
      // Arrange
      const { write, remove, pages, backup, seen } = opened(make());
      await write(flag(false));

      // Act, Assert
      await expect(seen()).resolves.toStrictEqual([false, flag(false), []]);
      await write(flag(true));
      await expect(seen()).resolves.toStrictEqual([true, flag(true), []]);
      await write(flag(false));
      await pages();
      await write(flag("maybe"));
      await expect(pages()).rejects.toBeInstanceOf(ConfigInvalid);
      await remove();
      await expect(pages()).rejects.toBeInstanceOf(ConfigInvalid);
      await expect(backup()).resolves.toBe(flag(false));
      await write("{}");
      await expect(seen()).resolves.toStrictEqual([true, "{}", []]);
    });

    it.each([
      ["not JSON", "{ messagePages: off"],
      ["a flag of the wrong type", flag("maybe")],
      ["a flag it doesn't know", JSON.stringify({ featureFlags: { somethingElse: true } })],
    ])("refuses one that's wrong from the first, %s, and keeps no copy", async (_case, text) => {
      // Arrange
      const { write, pages, backup } = opened(make());
      await write(text);

      // Act, Assert
      await expect(pages()).rejects.toBeInstanceOf(ConfigInvalid);
      await expect(backup()).resolves.toBeNull();
    });
  },
);
