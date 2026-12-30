import { existsSync, statSync } from "node:fs";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { DALBO_SQLITE, knownMigrations } from "dalbo-store-sqlite";
import { type Agent, agentSchema, type FilePath, filePathSchema, STORE_FILES } from "dalbo-facts";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { setStoreId } from "#tests/helpers/sets/setStore.ts";
import { changed } from "#tests/helpers/heldStores.ts";
import { dalbo, type RealRun, storeOf } from "#tests/helpers/realDalbo.ts";
import { reading, type Said, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import { snapshot } from "dalbo-facts/shared-test";
import type { Other } from "#tests/helpers/locks/otherProcess.ts";
import { goneProcess, heldBy, idling } from "./holders.ts";

/**
 * An author's Evolu database and secret, there whole or not at all (slice-033's contract, case 5, and
 * its C2, C3, C9 and C17): the folder one is made in, left as a dalbo still making it, or one that's
 * gone, leaves it; and a secret held between its file's making and its writing.
 */

const evoluOf = (world: Scenario): FilePath =>
  filePathSchema.parse(join(storeOf(world.folder), STORE_FILES.evolu));
const secretOf = (world: Scenario, author: Agent): FilePath =>
  filePathSchema.parse(join(evoluOf(world), "authors", `${author}.secret`));

/** A step's author alone. */
const authorSchema = wordsOf([agentSchema]);

/** The names in the Evolu folder of `author`'s databases, their `-wal` and `-shm` left out. */
const databasesOf = async (folder: FilePath, author: Agent): Promise<readonly FilePath[]> => {
  const theirs = new RegExp(String.raw`^dalbo-db-${author}-[\w-]{22}\.db$`, "u");
  const names = await readdir(folder);
  return names.filter((name) => theirs.test(name)).map((name) => filePathSchema.parse(name));
};

/** The folder a database is made in, and what it held as the scenario left it. */
interface Making {
  readonly at: FilePath;
  readonly was: ReturnType<typeof snapshot>;
}
const making = new WeakMap<Scenario, Making>();
const makingOf = (world: Scenario) => {
  const folder = making.get(world);
  if (folder === undefined) throw new Error("the scenario has no making folder");
  return folder;
};

/** The id of a process that runs till the scenario ends. */
const runningFor = async (world: Scenario): Promise<Other["pid"]> => {
  const other = await idling();
  heldBy(world, other);
  return other.pid;
};

Given(
  /^(\S+)'s database is being made by a dalbo (still running|that's gone)$/u,
  reading(
    wordsOf([agentSchema, z.enum(["still running", "that's gone"])]),
    async (world, author, maker) => {
      const process = maker === "still running" ? runningFor(world) : goneProcess();
      const pid = await process;
      const folder = join(evoluOf(world), `making-${author}-${String(pid)}-h4lfmade`);
      const at = filePathSchema.parse(folder);
      await mkdir(at);
      // As Evolu leaves one partway: the file there and not yet a database.
      await writeFile(join(at, `dalbo-db-${author}-${"A".repeat(22)}.db`), "");
      await writeFile(join(at, `dalbo-db-${author}-${"A".repeat(22)}.db-wal`), "half");
      making.set(world, { at, was: snapshot(at) });
    },
  ),
);

Then("the making folder is as it was", (world: Scenario) => {
  const { at, was } = makingOf(world);
  expect(snapshot(at)).toStrictEqual(was);
});

Then("the making folder is gone", (world: Scenario) => {
  expect(existsSync(makingOf(world).at)).toBe(false);
});

Then(
  /^(\S+) has (no database|one database, and no making folder is left)$/u,
  reading(wordsOf([agentSchema, saidSchema]), async (world, author, what) => {
    const folder = evoluOf(world);
    const count = what === "no database" ? 0 : 1;
    const databases = await databasesOf(folder, author);
    expect(databases).toHaveLength(count);
    if (count === 1) {
      const names = await readdir(folder);
      const left = names.filter((name) => name.startsWith("making-"));
      expect(left).toStrictEqual([]);
    }
  }),
);

// The file by its own name, empty, its `-wal` and `-shm` gone: as an older dalbo stopped at its first open left it.
Given(
  /^an older dalbo left (\S+)'s database empty$/u,
  reading(authorSchema, async (world, author) => {
    await world.setUp(`pnpm dalbo slice add --name "its first" --author ${author}`);
    const [name = ""] = await databasesOf(evoluOf(world), author);
    const file = join(evoluOf(world), name);
    await writeFile(file, "");
    await rm(`${file}-wal`, { force: true });
    await rm(`${file}-shm`, { force: true });
  }),
);

Given(
  /^(\S+)'s secret was left empty by an older dalbo$/u,
  reading(authorSchema, async (world, author) => {
    await mkdir(join(evoluOf(world), "authors"), { recursive: true });
    await writeFile(secretOf(world, author), "", { mode: 0o600 });
    // No database can be opened with it, so no row of theirs can be read.
    world.brokenByHand();
  }),
);

Then(
  /^(\S+)'s secret is still empty$/u,
  reading(authorSchema, (world, author) => {
    expect(statSync(secretOf(world, author)).size).toBe(0);
  }),
);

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
  reading(authorSchema, async (world, author) => {
    const at = join(storeOf(world.folder), "..", "backups");
    const [backup, ...more] = await readdir(at);
    expect(more).toStrictEqual([]);
    const evolu = filePathSchema.parse(join(at, backup ?? "", STORE_FILES.evolu));
    const databases = await databasesOf(evolu, author);
    expect(databases).toHaveLength(1);
    const names = await readdir(evolu);
    const left = names.filter((name) => name.startsWith("making-"));
    expect(left).toStrictEqual([]);
  }),
);

const PAUSE = join(import.meta.dirname, "pauseSecret.ts");

/** Whether `path` is there before `running` ends, looked for till one or the other. */
const thereBefore = async (path: FilePath, running: Promise<RealRun>): Promise<boolean> => {
  const ended = running.then(() => "ended" as const);
  while (!existsSync(path)) {
    const first = await Promise.race([ended, sleep(10, "waiting" as const)]);
    if (first === "ended") break;
  }
  return existsSync(path);
};

/** One message sent by `author`, with `vars` for that command alone. */
const sent = (
  world: Scenario,
  author: Agent,
  text: Said,
  vars: Parameters<typeof dalbo>[2] = {},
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
  reading(
    wordsOf([agentSchema, saidSchema, saidSchema]),
    async (world, author, firstText, secondText) => {
      const [at, go] = [world.path("secret-paused"), world.path("secret-goes-on")];
      const held = sent(world, author, firstText, {
        NODE_OPTIONS: `--import=${PAUSE}`,
        TEST_PAUSED_ON: `${author}.secret`,
        TEST_PAUSED_AT: at,
        TEST_PAUSED_GO: go,
      });
      const paused = await thereBefore(at, held);
      const second = await sent(world, author, secondText);
      await writeFile(go, "");
      const first = await held;
      expect(paused, `nothing was held as ${author}'s secret was written`).toBe(true);
      expect({ first, second }).toMatchObject({ first: { code: 0 }, second: { code: 0 } });
    },
  ),
);
