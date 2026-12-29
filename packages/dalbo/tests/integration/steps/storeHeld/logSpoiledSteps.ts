import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ShownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type SliceId } from "dalbo-facts";
import { Given } from "quickpickle";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";

/** A JSON store's log that can't be read, as a merge made by hand can leave one (slice-033d). A last line half written is another matter: that's a stopped write's. */

/** `words` put on a line of their own before the log's last. */
const spoiltBy = async (log: FilePath, words: ShownWords) => {
  const text = await readFile(log, "utf8");
  const lines = text.trimEnd().split("\n");
  await writeFile(log, `${lines.toSpliced(-1, 0, words).join("\n")}\n`);
};

Given(
  /^(?<slice>slice-\d+)'s log in the JSON store has "(?<words>.+)" before its last line$/u,
  async (world: Scenario, slice: SliceId, words: ShownWords) => {
    const log = join(logsOf(world.folder), "slices", slice, "slice.log.jsonl");
    await spoiltBy(filePathSchema.parse(log), words);
  },
);

// The last, as a scenario that runs across midnight has two.
Given(
  /^the last day's log in the JSON store has "(?<words>.+)" before its last line$/u,
  async (world: Scenario, words: ShownWords) => {
    const days = join(logsOf(world.folder), "days");
    const found = await readdir(days);
    const last = found.toSorted().at(-1) ?? "no day has a log";
    await spoiltBy(filePathSchema.parse(join(days, last)), words);
    world.brokenByHand();
  },
);

Given(
  /^(?<slice>slice-\d+)'s logs in the JSON store have been moved away$/u,
  async (world: Scenario, slice: SliceId) => {
    await rename(join(logsOf(world.folder), "slices", slice), join(world.folder, "moved-away"));
    world.brokenByHand();
  },
);
