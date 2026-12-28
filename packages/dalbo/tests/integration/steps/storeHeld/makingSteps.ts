import { existsSync, statSync } from "node:fs";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { knownMigrations } from "../../../../src/facts/layout/migrations.ts";
import { DALBO_SQLITE } from "dalbo-store-sqlite";
import { STORE_FILES } from "dalbo-facts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { setStoreId } from "../../../helpers/sets/setStore.ts";
import { changed } from "../../../helpers/heldStores.ts";
import { dalbo, type RealRun, storeOf } from "../../../helpers/realDalbo.ts";
import { snapshot } from "dalbo-facts/shared-test";
import { goneProcess, heldBy, idling } from "./holders.ts";

/**
 * An author's Evolu database and secret, there whole or not at all (slice-033's contract, case 5, and
 * its C2, C3, C9 and C17): the folder one is made in, left as a dalbo still making it, or one that's
 * gone, leaves it; and a secret held between its file's making and its writing.
 */

const evoluOf = (world: Scenario): string => join(storeOf(world.folder), STORE_FILES.evolu);
const secretOf = (world: Scenario, author: string): string =>
  join(evoluOf(world), "authors", `${author}.secret`);

/** The names in the Evolu folder of `author`'s databases, their `-wal` and `-shm` left out. */
const databasesOf = async (folder: string, author: string): Promise<readonly string[]> => {
  const theirs = new RegExp(String.raw`^dalbo-db-${author}-[\w-]{22}\.db$`, "u");
  return (await readdir(folder)).filter((name) => theirs.test(name));
};

const making = new WeakMap<
  Scenario,
  { readonly at: string; readonly was: Readonly<Record<string, string>> }
>();
const makingOf = (world: Scenario) => {
  const folder = making.get(world);
  if (folder === undefined) throw new Error("the scenario has no making folder");
  return folder;
};

Given(
  /^(\S+)'s database is being made by a dalbo (still running|that's gone)$/u,
  async (world: Scenario, author: string, maker: string) => {
    let pid = 0;
    if (maker === "still running") {
      const other = await idling();
      heldBy(world, other);
      pid = other.pid;
    } else pid = await goneProcess();
    const at = join(evoluOf(world), `making-${author}-${String(pid)}-h4lfmade`);
    await mkdir(at);
    // As Evolu leaves one partway: the file there and not yet a database.
    await writeFile(join(at, `dalbo-db-${author}-${"A".repeat(22)}.db`), "");
    await writeFile(join(at, `dalbo-db-${author}-${"A".repeat(22)}.db-wal`), "half");
    making.set(world, { at, was: snapshot(at) });
  },
);

Then("the making folder is as it was", (world: Scenario) => {
  const { at, was } = makingOf(world);
  expect(snapshot(at)).toEqual(was);
});

Then("the making folder is gone", (world: Scenario) => {
  expect(existsSync(makingOf(world).at)).toBe(false);
});

Then(
  /^(\S+) has (no database|one database, and no making folder is left)$/u,
  async (world: Scenario, author: string, what: string) => {
    const folder = evoluOf(world);
    const count = what === "no database" ? 0 : 1;
    expect(await databasesOf(folder, author)).toHaveLength(count);
    if (count === 1) {
      const left = (await readdir(folder)).filter((name) => name.startsWith("making-"));
      expect(left).toEqual([]);
    }
  },
);

// The file by its own name, empty, its `-wal` and `-shm` gone: as an older dalbo stopped at its first open left it.
Given(/^an older dalbo left (\S+)'s database empty$/u, async (world: Scenario, author: string) => {
  await world.setUp(`pnpm dalbo slice add --name "its first" --author ${author}`);
  const [name = ""] = await databasesOf(evoluOf(world), author);
  const file = join(evoluOf(world), name);
  await writeFile(file, "");
  await rm(`${file}-wal`, { force: true });
  await rm(`${file}-shm`, { force: true });
});

Given(
  /^(\S+)'s secret was left empty by an older dalbo$/u,
  async (world: Scenario, author: string) => {
    await mkdir(join(evoluOf(world), "authors"), { recursive: true });
    await writeFile(secretOf(world, author), "", { mode: 0o600 });
    // No database can be opened with it, so no row of theirs can be read.
    world.brokenByHand();
  },
);

Then(/^(\S+)'s secret is still empty$/u, (world: Scenario, author: string) => {
  expect(statSync(secretOf(world, author)).size).toBe(0);
});

Given("Evolu's store is a migration behind", async (world: Scenario) => {
  const version = knownMigrations(DALBO_SQLITE.migrations).at(-2);
  await changed(world.folder, (config) => {
    for (const entry of config.stores) {
      if (entry.type === "evolu") Object.assign(entry, { version: { ...version } });
    }
  });
});

Then(
  /^the backup holds (\S+)'s database, and no making folder$/u,
  async (world: Scenario, author: string) => {
    const at = join(storeOf(world.folder), "..", "backups");
    const [backup, ...more] = await readdir(at);
    expect(more).toEqual([]);
    const evolu = join(at, backup ?? "", STORE_FILES.evolu);
    expect(await databasesOf(evolu, author)).toHaveLength(1);
    expect((await readdir(evolu)).filter((name) => name.startsWith("making-"))).toEqual([]);
  },
);

const PAUSE = join(import.meta.dirname, "pauseSecret.ts");

/** Whether `path` is there before `running` ends, looked for till one or the other. */
const thereBefore = async (path: string, running: Promise<RealRun>): Promise<boolean> => {
  const ended = running.then(() => "ended" as const);
  while (!existsSync(path)) {
    if ((await Promise.race([ended, sleep(10, "waiting" as const)])) === "ended") break;
  }
  return existsSync(path);
};

/** One message sent by `author`, with `vars` for that command alone. */
const sent = (
  world: Scenario,
  author: string,
  text: string,
  vars: Readonly<Record<string, string>> = {},
): Promise<RealRun> =>
  dalbo(world.folder, ["sliks", "tx", text, "--to", "cl-reader"], {
    DALBO_STORE: setStoreId(),
    DALBO_AUTHOR: author,
    DALBO_CLANKER: author,
    ...vars,
  });

// The first send stops between its secret's file and the words in it; the second is whole before it goes on.
When(
  /^(\S+) sends "(.+)", and "(.+)" while the first is making (?:its|their) secret$/u,
  async (world: Scenario, author: string, first: string, second: string) => {
    const [at, go] = [world.path("secret-paused"), world.path("secret-goes-on")];
    const held = sent(world, author, first, {
      NODE_OPTIONS: `--import=${PAUSE}`,
      TEST_PAUSED_ON: `${author}.secret`,
      TEST_PAUSED_AT: at,
      TEST_PAUSED_GO: go,
    });
    const paused = await thereBefore(at, held);
    const other = await sent(world, author, second);
    await writeFile(go, "");
    const runs = { first: await held, second: other };
    expect(paused, `nothing was held as ${author}'s secret was written`).toBe(true);
    expect(runs).toMatchObject({ first: { code: 0 }, second: { code: 0 } });
  },
);
