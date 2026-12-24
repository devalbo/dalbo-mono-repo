import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Agent } from "dalbo-facts";
import { type DocString, Given } from "quickpickle";
import { ASKS_FOLDER } from "#src/pages/views/asks/questions.contract.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";

/** The asks' files a scenario starts with (slice-046b): as a clanker writes them, each day counted from the one it's run on. */

const DAY_MS = 86_400_000;

/** `{{today}}`, or `{{3 days ago}}`: split by it, every second part is one, without its braces. */
const DAY = /\{\{(today|\d+ days? ago)\}\}/u;

/** The day it is, or that many before, in UTC as an ask has it. */
const dayOf = (words: ShownWords) =>
  new Date(Date.now() - (words === "today" ? 0 : Number.parseInt(words, 10)) * DAY_MS)
    .toISOString()
    .slice(0, "2026-12-24".length);

const withDays = (text: DocString) =>
  text
    .toString()
    .split(DAY)
    .map((part, at) => (at % 2 === 0 ? part : dayOf(shownWords(part))))
    .join("");

Given(
  /^(\S+) has asked (\S+):$/u,
  async (world: Scenario, asker: Agent, asked: Agent, text: DocString) => {
    const folder = join(rootOf(world.folder), ASKS_FOLDER, `for-${asked}`);
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, `from-${asker}.md`), `${withDays(text)}\n`);
  },
);
