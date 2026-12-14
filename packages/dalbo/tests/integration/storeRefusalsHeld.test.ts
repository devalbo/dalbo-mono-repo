import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import {
  AS,
  changed,
  configAt,
  configOf,
  held,
  init,
  onSqlite,
  secretsIn,
  setUp,
  sqliteFacts,
} from "../helpers/heldStores.ts";
import { dalbo, freshWorkspace, relayForTests, storeOf } from "../helpers/realDalbo.ts";
import { migrateEach } from "../helpers/rebuilt.ts";
import { sqliteIn } from "../helpers/storeFiles.ts";
import { makeVersionOne } from "../helpers/versionOne.ts";

/**
 * slice-003a2c's refusals and `init` on real files, through the real binary (cl-rv1's
 * verification): what a fake can't show, and the steps' own tests leave. Each names its V.
 */

const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");
const SPAWNS_MS = 180_000;
const viaRelay = relayForTests();
const slices = (workspace: FilePath, store = "") =>
  dalbo(workspace, ["slices", ...viaRelay()], { ...AS, DALBO_STORE: store });

/** Version 1's store set up, then rebuilt by `facts migrate`'s two runs: a store this dalbo opens. */
const setUpCurrent = async (kind: "parity"): Promise<FilePath> => {
  const workspace = await setUp(kind);
  await migrateEach(workspace, kind);
  return workspace;
};

/** The backups beside the store: the rebuild's asides, and any a refusal would make. */
const backupsIn = (workspace: FilePath) => readdir(join(workspace, "backups"));

/**
 * Each trouble a command meets, made on version 1's pair rebuilt (slice-003a2a: version 1's is
 * older here), and the code it's refused with.
 */
const TROUBLES: readonly (readonly [string, (workspace: FilePath) => Promise<void> | void])[] = [
  ["STORE_NOT_SET_UP", (workspace) => rm(configAt(workspace))],
  [
    "STORE_OLDER",
    (workspace) => {
      onSqlite(
        workspace,
        "DELETE FROM __drizzle_migrations WHERE id = (SELECT max(id) FROM __drizzle_migrations)",
      );
    },
  ],
  [
    "STORE_DIVERGED",
    (workspace) => {
      onSqlite(
        workspace,
        `INSERT INTO __drizzle_migrations (hash, name) VALUES ('${"b".repeat(64)}', '20991231000000_draft')`,
      );
    },
  ],
  ["STORE_MISSING", (workspace) => rm(sqliteIn(storeOf(workspace)))],
  [
    "STORE_UNLISTED",
    (workspace) =>
      changed(workspace, (config) => {
        config.stores = config.stores.filter((entry) => entry.type === "sqlite");
      }),
  ],
  ["STORE_UNREADABLE", (workspace) => writeFile(sqliteIn(storeOf(workspace)), "x".repeat(200))],
  ["STORE_CONFIG_INVALID", (workspace) => writeFile(configAt(workspace), "{ not json")],
];

describe("a refusal changes nothing but the lock file (V5, V7, V18, V42)", () => {
  it.each(TROUBLES)(
    "%s: a read, a write and facts migrate, each file the same after",
    async (code, trouble) => {
      const workspace = await setUpCurrent("parity");
      await trouble(workspace);
      const before = held(storeOf(workspace));
      const backups = await backupsIn(workspace);
      const sqlite = { ...AS, DALBO_STORE: code === "STORE_NOT_SET_UP" ? "" : "sqlite" };
      const runs = [
        await slices(workspace),
        await dalbo(workspace, ["slice", "add", "--name", "x", ...viaRelay()], AS),
        // Older is what `facts migrate` is for, so there the pair unnamed is what it refuses.
        await dalbo(workspace, ["facts", "migrate"], code === "STORE_OLDER" ? AS : sqlite),
      ];
      expect(runs.map((run) => run.code)).toEqual([2, 2, 2]);
      const said = code === "STORE_OLDER" ? runs.slice(0, 2) : runs;
      for (const run of said) expect(run.stdout).toMatch(new RegExp(`^dalbo: ${code}: `, "u"));
      for (const run of runs) expect(run.stderr).not.toMatch(/\n\s+at /u);
      expect(held(storeOf(workspace))).toEqual(before);
      expect(await backupsIn(workspace)).toEqual(backups);
    },
    SPAWNS_MS,
  );

  it(
    "a folder with only a relay, the archive's file and one set aside is new (V5)",
    async () => {
      const workspace = await freshWorkspace();
      const store = storeOf(workspace);
      await mkdir(join(store, "dalbo-db-relay"), { recursive: true });
      await mkdir(join(store, "aside-1"));
      await writeFile(join(store, "facts.sqlite"), "the archive's");
      await writeFile(join(store, "aside-1", "dalbo-db.sqlite"), "aside");
      const before = held(store);
      expect((await slices(workspace)).stdout).toMatch(/no dalbo-store\.json, and no store\n/u);
      expect(held(store)).toEqual(before);
    },
    SPAWNS_MS,
  );
});

describe("init, on real files (V6, V14, V20)", () => {
  it(
    "finishes a pair whose init was stopped with only its SQLite made, changing no fact",
    async () => {
      const workspace = await freshWorkspace();
      await makeVersionOne(storeOf(workspace), "sqlite", NO_RELAY);
      expect((await slices(workspace)).stdout).toMatch(/STORE_NOT_SET_UP: .*it holds sqlite/u);
      const facts = await sqliteFacts(storeOf(workspace));
      expect(await init(workspace, "parity")).toMatchObject({ code: 0 });
      expect((await configOf(workspace)).stores.map((entry) => entry.type).toSorted()).toEqual([
        "evolu",
        "parity",
        "sqlite",
      ]);
      expect(await sqliteFacts(storeOf(workspace))).toEqual(facts);
    },
    SPAWNS_MS,
  );

  it(
    "writes no secret in the config, and says none (V14)",
    async () => {
      const workspace = await freshWorkspace();
      const made = await init(workspace, "parity");
      const text = `${await readFile(configAt(workspace), "utf8")}${made.stdout}${made.stderr}`;
      for (const secret of await secretsIn(storeOf(workspace))) expect(text).not.toContain(secret);
    },
    SPAWNS_MS,
  );
});

/** The pair, its SQLite entry's id `main` and the pair's own `both`, as a person may write them. */
const otherIds = async (): Promise<FilePath> => {
  const workspace = await setUpCurrent("parity");
  await changed(workspace, (config) => {
    for (const entry of config.stores) {
      if (entry.type === "sqlite") entry.id = "main";
      if (entry.type === "parity") {
        entry.id = "both";
        entry.config.stores = ["main", "evolu"];
      }
    }
  });
  return workspace;
};

describe("an id is an id, not its store's type (V20)", () => {
  it(
    "unset, opens the pair, whatever its id",
    async () => {
      expect((await slices(await otherIds())).stdout).toMatch(/slice-001/u);
    },
    SPAWNS_MS,
  );

  // Expected to fail: DALBO_STORE is read as one of the three types before the config is, so an id
  // the config has is refused, and one it hasn't is refused naming the types, not the config's ids
  // (Design 1: "An id the config doesn't have is refused, naming the ids it has"). cl-rv1's msg 41.
  // Slice-003a3's to build (devalbo, 2026-12-13).
  it.fails(
    "opens the store DALBO_STORE names by its id",
    async () => {
      expect((await slices(await otherIds(), "main")).stdout).toMatch(/slice-001/u);
    },
    SPAWNS_MS,
  );

  it(
    "refuses a type that's no id here, naming the config's ids",
    async () => {
      const refused = await slices(await otherIds(), "sqlite");
      expect(refused.code).toBe(2);
      expect(refused.stdout).toMatch(/VALUE_INVALID: .*main.*evolu.*both/su);
    },
    SPAWNS_MS,
  );
});
