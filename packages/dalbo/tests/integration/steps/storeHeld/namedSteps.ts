import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Agent, type FilePath, STORE_FILES } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { type RealRun, storeOf } from "#tests/helpers/realDalbo.ts";
import { thereBeforeEnd } from "#tests/helpers/across/thereBeforeEnd.ts";
import { heldBy, letGoLater } from "./holders.ts";

/** Two real dalbos, one holding the lock and one refused, which names it (slice-033d1). */

const HOLD = join(import.meta.dirname, "pauseSecret.ts");

/** Where one that's stopped says it is, what lets it go on, and what a command's given to be stopped by. */
interface Stopped {
  readonly at: FilePath;
  readonly go: FilePath;
  readonly vars: ShownWords;
}

type StoppedWhen = "written" | "never" | "looked" | "opened";

/** The file it's told by: SQLite's own as it's opened, and else the note of who has the lock. */
const toldBy = (when: StoppedWhen) =>
  when === "opened" ? STORE_FILES.sqlite : shownWords(".holder.json");

/** A command stopped as its note of the lock is `written`, till it's let go on; or there for ever, waiting for nothing. Or not stopped, and said to be waiting once it has `looked` at who has the lock, or `opened` SQLite's file. */
export const stoppedBy = (world: Scenario, when: StoppedWhen): Stopped => {
  const [at, go] = [world.path("note-left"), world.path("goes-on")];
  const on = `NODE_OPTIONS=--import=${HOLD} TEST_PAUSED_ON=${toldBy(when)} TEST_PAUSED_WHEN=${when}`;
  return { at, go, vars: shownWords(`${on} TEST_PAUSED_AT=${at} TEST_PAUSED_GO=${go}`) };
};

Given(
  /^(?<who>\S+) is running "pnpm dalbo (?<what>.+)", stopped as it has the lock$/u,
  async (world: Scenario, author: Agent, command: ShownWords) => {
    const { at, go, vars } = stoppedBy(world, "written");
    const signed = `DALBO_AUTHOR=${author} DALBO_CLANKER=${author}`;
    const running = world.run(`${vars} ${signed} pnpm dalbo ${command}`);
    heldBy(world, {
      pid: 0,
      letGo: async () => {
        await writeFile(go, "");
        await expect(running, "the one that was stopped").resolves.toMatchObject({ code: 0 });
      },
    });
    const left = await thereBeforeEnd(at, running);
    expect(left, "it ended, and never left a note").toBe(true);
  },
);

const ranAsAsked = async (world: Scenario, command: ShownWords): Promise<RealRun> => {
  await world.runAsAsked(command);
  return world.ran;
};

// Timed from when it began to wait, and not from when it was started: on a slow machine the two are seconds apart. A read waits inside SQLite, from when it opens the file.
When(
  /^I run "(?<command>.*)" and the other dalbo lets go 2 s after it (?<did>began to wait|opened SQLite's file)$/u,
  async (world: Scenario, command: ShownWords, did: ShownWords) => {
    const { at, vars } = stoppedBy(world, did === "began to wait" ? "looked" : "opened");
    const running = ranAsAsked(world, shownWords(`${vars} ${command}`));
    await expect(thereBeforeEnd(at, running), "it waited before it ended").resolves.toBe(true);
    await letGoLater(world);
    await running;
  },
);

Then("no note of who has a lock is left", async (world: Scenario) => {
  const files = await readdir(storeOf(world.folder), { recursive: true });
  expect(files.filter((name) => name.endsWith(".holder.json"))).toStrictEqual([]);
});
