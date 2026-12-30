import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Agent } from "dalbo-facts";
import { Given } from "quickpickle";
import { expect } from "vitest";
import { thereBeforeEnd } from "#tests/helpers/across/thereBeforeEnd.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { heldBy } from "#tests/integration/steps/storeHeld/holders.ts";

/** A real dalbo stopped partway through its write, killed or held there (slice-062g), and the note it leaves. */

const STOPPED_AT = join(import.meta.dirname, "stoppedAt.ts");

/** A command, whose, and how far its write is to get. */
interface Asked {
  readonly author: Agent;
  readonly command: ShownWords;
  readonly howFar: ShownWords;
}
interface Stopping {
  readonly told: ReturnType<Scenario["path"]>;
  readonly line: ShownWords;
}
/** `command` run as `author`, to be stopped `howFar` along; and the file that says it was. Each has its own, as a scenario may stop two. */
const stopping = (
  world: Scenario,
  { author, command, howFar }: Asked,
  go: ReturnType<Scenario["path"]> | null,
): Stopping => {
  // The scenario's own words, as one: a place `stoppedAt.ts` doesn't know is never got to, and fails there.
  const place = howFar.replaceAll(" ", "-");
  const told = world.path(`stopped-${author}-${place}`);
  const held = go === null ? "" : ` TEST_STOPPED_GO=${go}`;
  const on = `NODE_OPTIONS=--import=${STOPPED_AT} TEST_STOPPED_AT=${place} TEST_STOPPED_TOLD=${told}${held}`;
  const signed = `DALBO_AUTHOR=${author} DALBO_CLANKER=${author}`;
  return { told, line: shownWords(`${on} ${signed} pnpm dalbo ${command}`) };
};

Given(
  /^(?<who>\S+)'s "pnpm dalbo (?<what>.+)" was killed (?<howFar>before .+|once .+|as .+)$/u,
  async (world: Scenario, author: Agent, command: ShownWords, howFar: ShownWords) => {
    const { told, line } = stopping(world, { author, command, howFar }, null);
    const { stdout, stderr } = await world.run(line);
    expect(existsSync(told), `it never got so far\n${stdout}${stderr}`).toBe(true);
  },
);

Given(
  /^(?<who>\S+) is running "pnpm dalbo (?<what>.+)", held (?<howFar>before .+|once .+)$/u,
  async (world: Scenario, author: Agent, command: ShownWords, howFar: ShownWords) => {
    const go = world.path("write-goes-on");
    const { told, line } = stopping(world, { author, command, howFar }, go);
    const running = world.run(line);
    heldBy(world, {
      pid: 0,
      letGo: async () => {
        await writeFile(go, "");
        await expect(running, "the one that was held").resolves.toMatchObject({ code: 0 });
      },
    });
    const isHeld = await thereBeforeEnd(told, running);
    expect(isHeld, "it ended, and never got so far").toBe(true);
  },
);
