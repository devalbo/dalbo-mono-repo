import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { FilePath } from "../../src/adapters/ports.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
} from "../../src/facts/sqliteStore.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { sqliteUpTo } from "../helpers/invented.ts";
import {
  dalbo,
  freshWorkspace,
  relayForTests,
  setUpWorkspace,
  setUpWorkspaceIn,
  storeOf,
} from "../helpers/realDalbo.ts";
import { sliceFact } from "../helpers/sliceFacts.ts";
import { VERSION_1 } from "../helpers/storeConfigs.ts";

/** Each case spawns dalbo up to eight times. */
const SPAWNS_MS = 120_000;
const viaRelay = relayForTests();
const AS = { DALBO_AUTHOR: "devalbo" };

const configFileSchema = z.looseObject({
  stores: z.array(
    z.looseObject({
      id: z.string(),
      version: z.looseObject({ name: z.string(), hash: z.string() }).optional(),
    }),
  ),
});
const configAt = (workspace: FilePath): string => join(storeOf(workspace), "dalbo-store.json");
const versionsIn = async (workspace: FilePath) =>
  Object.fromEntries(
    configFileSchema
      .parse(JSON.parse(await readFile(configAt(workspace), "utf8")))
      .stores.map((entry) => [entry.id, entry.version?.name]),
  );

/** The config's Evolu entry set back to version 1's fourth migration, name and hash, as an older dalbo wrote it. */
const evoluSetBack = async (workspace: FilePath): Promise<void> => {
  const config = configFileSchema.parse(JSON.parse(await readFile(configAt(workspace), "utf8")));
  for (const entry of config.stores) {
    for (const fourth of VERSION_1.slice(3, 4)) {
      if (entry.id === "evolu") entry.version = { ...fourth };
    }
  }
  await writeFile(configAt(workspace), JSON.stringify(config));
};

const migrateRun = (workspace: FilePath, store: string) =>
  dalbo(workspace, ["facts", "migrate"], { ...AS, DALBO_STORE: store });
const slices = (workspace: FilePath, store = "") =>
  dalbo(workspace, ["slices", ...viaRelay()], { ...AS, DALBO_STORE: store });

describe("facts migrate on the real binary (Design 2, Design 3)", () => {
  it(
    "brings an older dalbo's SQLite up, set up by init at the version read, its facts kept",
    async () => {
      const workspace = await freshWorkspace();
      await mkdir(storeOf(workspace), { recursive: true });
      const file = sqliteFileSchema.parse(join(storeOf(workspace), "dalbo-db.sqlite"));
      makeSqliteStore(sqliteUpTo(4), file);
      const older = openSqliteStore(DALBO_SQLITE, file, agentSchema.parse("devalbo"));
      await older.write([sliceFact()]);
      await older.close();
      await setUpWorkspaceIn(workspace, "sqlite");
      expect((await slices(workspace, "sqlite")).stdout).toMatch(
        /^dalbo: STORE_OLDER: .*sqlite lacks 20261206171733_facts/mu,
      );
      const run = await migrateRun(workspace, "sqlite");
      expect(run).toMatchObject({ code: 0 });
      expect(run.stdout).toMatch(
        /^dalbo: backed up sqlite to .*\/backups\/[\w-]+-sqlite-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\dZ$/mu,
      );
      expect(run.stdout).toMatch(/^dalbo: sqlite: current, added 20261206171733_facts$/mu);
      expect((await slices(workspace, "sqlite")).stdout).toMatch(/slice-001/u);
      expect(await readdir(join(dirname(storeOf(workspace)), "backups"))).toHaveLength(1);
      expect((await migrateRun(workspace, "sqlite")).stdout).toBe(
        "dalbo: sqlite: already current\n",
      );
    },
    SPAWNS_MS,
  );
});

describe("facts migrate on the real binary: a pair, and its backups (Design 2)", () => {
  it(
    "refuses the pair, and brings one of it up, the other's version untouched",
    async () => {
      const workspace = await setUpWorkspace();
      expect(
        await dalbo(workspace, ["slice", "add", "--name", "a slice", ...viaRelay()], AS),
      ).toMatchObject({ code: 0 });
      await evoluSetBack(workspace);
      const pair = await dalbo(workspace, ["facts", "migrate"], AS);
      expect([pair.code, pair.stdout]).toEqual([
        2,
        expect.stringMatching(/^dalbo: STORE_REQUIRED: facts migrate brings one store up a run/u),
      ]);
      const before = await versionsIn(workspace);
      const run = await migrateRun(workspace, "evolu");
      expect(run.stdout).toMatch(/^dalbo: evolu: current, for devalbo$/mu);
      expect(await versionsIn(workspace)).toEqual({ ...before, evolu: "20261206171733_facts" });
      expect((await slices(workspace)).stdout).toMatch(/slice-001/u);
    },
    SPAWNS_MS,
  );

  it(
    "lists a store's backups once there are over 3, oldest first",
    async () => {
      const workspace = await setUpWorkspace("evolu");
      for (let run = 0; run < 4; run += 1) {
        await evoluSetBack(workspace);
        expect(await migrateRun(workspace, "evolu")).toMatchObject({ code: 0 });
      }
      const fourth = await (async () => {
        await evoluSetBack(workspace);
        return migrateRun(workspace, "evolu");
      })();
      expect(fourth.stdout).toMatch(
        /has 5 backups of evolu, each with the store's secrets:\n(?: {2}\S+ {2}[\d.]+ k?M?B\n){5} {2}yours to delete/u,
      );
      expect(existsSync(join(dirname(storeOf(workspace)), "backups"))).toBe(true);
    },
    SPAWNS_MS,
  );
});
