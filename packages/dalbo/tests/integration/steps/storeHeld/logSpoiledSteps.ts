import { readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ShownWords } from "dalbo-brands";
import type { SliceId } from "dalbo-facts";
import { Given } from "quickpickle";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { logsOf } from "#tests/helpers/jsonStoreHeld.ts";

/** A JSON store's log that can't be read, as a merge made by hand can leave one (slice-033d). A last line half written is another matter: that's a stopped write's. */

Given(
  /^(?<slice>slice-\d+)'s log in the JSON store has "(?<words>.+)" before its last line$/u,
  async (world: Scenario, slice: SliceId, words: ShownWords) => {
    const log = join(logsOf(world.folder), "slices", slice, "slice.log.jsonl");
    const text = await readFile(log, "utf8");
    const lines = text.trimEnd().split("\n");
    await writeFile(log, `${lines.toSpliced(-1, 0, words).join("\n")}\n`);
  },
);

Given(
  /^(?<slice>slice-\d+)'s logs in the JSON store have been moved away$/u,
  async (world: Scenario, slice: SliceId) => {
    await rename(join(logsOf(world.folder), "slices", slice), join(world.folder, "moved-away"));
    world.brokenByHand();
  },
);
