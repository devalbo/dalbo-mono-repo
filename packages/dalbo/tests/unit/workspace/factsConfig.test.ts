import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { formatMessage, type Message } from "@optique/core/message";
import { agentSchema, JSONL_FS, STORE_FILES, storeFolderSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { factsGiven } from "#shared-test/opening.ts";
import { factsOver } from "#src/adapters/facts.ts";
import type { JsonChoice } from "#src/adapters/folderPorts.ts";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import { storeConfigSchema } from "#src/facts/layout/config.ts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";

/** The workspace's config as the JSON store reads it, on Node's files (slice-043). */

/** A store's folder and its JSON store's root, `config.json` there holding `text`. */
const placed = async (text: Parameters<typeof writeFile>[1]) => {
  const at = tempFolder("dalbo-facts-config-");
  const [folder, root] = [storeFolderSchema.parse(join(at, "store")), join(at, "records")];
  await mkdir(root, { recursive: true });
  const file = join(root, "config.json");
  await writeFile(file, text);
  const trio = configOf("trio", THIS_REPO, newest);
  const stores = trio.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, config: { root } } : entry,
  );
  const config = storeConfigSchema.parse({ ...trio, stores });
  return { folder, file, judged: judgedStoreOf(folder, { is: "current" }, config) };
};
const CHOICE: JsonChoice = {
  author: agentSchema.parse("agent-a"),
  held: null,
  stillCurrent: JUST_BUILT,
};

describe("factsOver, the workspace's config (slice-043)", () => {
  it("reads its flag from config.json there, keeping a copy in the store's folder (slice-043)", async () => {
    // Arrange
    const { folder, judged } = await placed('{ "featureFlags": { "messagePages": false } }');
    const facts = factsOver(factsGiven({}));
    await using store = await facts.openJson(judged, CHOICE);

    // Act, Assert
    const pages = await store.everyPage(true);
    expect(pages.messagePages).toBe(false);
    await expect(readFile(join(folder, STORE_FILES.configBackup), "utf8")).resolves.toContain(
      "false",
    );
    await expect(facts.configOf(folder)).resolves.toStrictEqual({ is: "none" });
  });

  it("says a copy that can't be written once a command, however often a setting is read", async () => {
    // Arrange
    const { folder, judged } = await placed("{}");
    await mkdir(join(folder, STORE_FILES.configBackup, "inside"), { recursive: true });
    const said: Message[] = [];
    const facts = factsOver(
      factsGiven({
        said: (words) => {
          said.push(words);
        },
      }),
    );
    await using store = await facts.openJson(judged, CHOICE);

    // Act
    await store.everyPage(true);
    await store.everyPage(true);

    // Assert
    expect(said.map((words) => formatMessage(words, { quotes: false }))).toStrictEqual([
      expect.stringContaining("config.json is right, and its copy"),
    ]);
  });
});

describe("factsOver, a config that isn't right", () => {
  it("reads no setting from a file that isn't right, its copy there or not", async () => {
    // Arrange
    const { file, judged } = await placed("{}");
    await using store = await factsOver(factsGiven({})).openJson(judged, CHOICE);
    await store.everyPage(true);
    await writeFile(file, "{");

    // Act, Assert
    await expect(store.everyPage(true)).rejects.toBeInstanceOf(ConfigInvalid);
  });
});
