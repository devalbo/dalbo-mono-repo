import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { formatMessage, type Message } from "@optique/core/message";
import {
  agentSchema,
  JSONL_FS,
  relayAddressSchema,
  STORE_FILES,
  storeFolderSchema,
} from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { factsGiven } from "../../../shared-test/opening.ts";
import { factsOver } from "../../../src/adapters/facts.ts";
import { JUST_BUILT } from "../../../src/commands/store/judged.ts";
import { storeConfigSchema } from "../../../src/facts/layout/config.ts";
import { judgedStoreOf } from "../../../src/facts/layout/version.ts";
import { configOf } from "../../helpers/storeConfigs.ts";

/** The workspace's config as the JSON store reads it, on Node's files (slice-043). */

/** A store's folder and its JSON store's root, `config.json` there holding `text`. */
const placed = async (text: Parameters<typeof writeFile>[1]) => {
  const at = tempFolder("dalbo-facts-config-");
  const [folder, root] = [storeFolderSchema.parse(join(at, "store")), join(at, "records")];
  await mkdir(root, { recursive: true });
  const file = join(root, "config.json");
  await writeFile(file, text);
  const trio = configOf("trio");
  const stores = trio.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, config: { root } } : entry,
  );
  const config = storeConfigSchema.parse({ ...trio, stores });
  return { folder, file, judged: judgedStoreOf(folder, { is: "current" }, config) };
};
const CHOICE = {
  kind: JSONL_FS,
  author: agentSchema.parse("agent-a"),
  relay: relayAddressSchema.parse(wsAt("localhost:9/")),
  held: null,
  stillCurrent: JUST_BUILT,
} as const;

describe("factsOver, the workspace's config (slice-043)", () => {
  it("reads its flag from config.json there, keeping a copy in the store's folder (slice-043)", async () => {
    const { folder, judged } = await placed('{ "featureFlags": { "messagePages": false } }');
    const facts = factsOver(factsGiven());
    await using store = await facts.openJson(judged, CHOICE);
    expect((await store.everyPage(true)).messagePages).toBe(false);
    expect(await readFile(join(folder, STORE_FILES.configBackup), "utf8")).toContain("false");
    expect(await facts.configOf(folder)).toEqual({ is: "none" });
  });

  it("says a file that isn't right once a command, however often a setting is read", async () => {
    const { file, judged } = await placed("{}");
    const said: Message[] = [];
    const facts = factsOver(
      factsGiven({
        said: (words) => {
          said.push(words);
        },
      }),
    );
    await using store = await facts.openJson(judged, CHOICE);
    await store.everyPage(true);
    await writeFile(file, "{");
    await store.everyPage(true);
    await store.everyPage(true);
    expect(said.map((words) => formatMessage(words, { quotes: false }))).toEqual([
      expect.stringContaining("config.json is wrong"),
    ]);
  });
});
