import { readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import { DALBO_SQLITE } from "../../src/facts/sqliteStore.ts";
import {
  AS,
  configAt,
  evoluFacts,
  held,
  init,
  migrate,
  olderPair,
  onSqlite,
  only,
  secretsIn,
  setBack,
  setUp,
  sqliteFacts,
} from "../helpers/heldStores.ts";
import { dalbo, relayForTests, storeOf } from "../helpers/realDalbo.ts";
import { snapshot, sqliteIn } from "../helpers/storeFiles.ts";
import { VERSION_1 } from "../helpers/storeConfigs.ts";

/**
 * slice-003a2c's `facts migrate` and `facts copy` on real files, through the real binary (cl-rv1's
 * verification): two authors' facts compared whole, not counted. Each names its V.
 */

const SPAWNS_MS = 180_000;
const viaRelay = relayForTests();
const slices = (workspace: FilePath, store = "") =>
  dalbo(workspace, ["slices", ...viaRelay()], { ...AS, DALBO_STORE: store });

const FILES = { sqlite: "dalbo-db.sqlite", evolu: "dalbo-db-evolu/" } as const;

/** The backup of `now` holds that store as `before` had it, its modes with it, and not the other. */
const backupIs = async (
  store: string,
  now: "sqlite" | "evolu",
  before: Readonly<Record<string, string>>,
): Promise<void> => {
  const backups = join(dirname(store), "backups");
  const [made = ""] = (await readdir(backups)).filter((name) => name.includes(`-${now}-`));
  const backup = join(backups, made);
  const kept = snapshot(backup);
  if (now === "sqlite") {
    expect(Object.keys(kept).toSorted()).toEqual(["dalbo-db.sqlite", "dalbo-store.json"]);
    expect(await sqliteFacts(backup)).toEqual(await sqliteFacts(store));
    return;
  }
  expect(Object.keys(only(kept, FILES.sqlite))).toEqual([]);
  // By content: a copy's time is its own.
  const contents = (files: Readonly<Record<string, string>>) =>
    Object.entries(only(files, FILES.evolu))
      .map(([name, said]) => `${name} ${said.split(" ").at(-1) ?? ""}`)
      .toSorted();
  expect(contents(kept)).toEqual(contents(before));
  for (const name of Object.keys(only(before, FILES.evolu))) {
    const modes = [await stat(join(backup, name)), await stat(join(store, name))];
    expect(modes[0]?.mode, name).toBe(modes[1]?.mode);
  }
};

const tablesIn = (store: string) => {
  const db = new DatabaseSync(sqliteIn(store));
  const all = db.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all();
  db.close();
  return all;
};

/** The table version 1's fifth migration makes first. */
const fifthsTable = async (): Promise<string> => {
  const fifth = join(DALBO_SQLITE.migrations, VERSION_1.at(-1)?.name ?? "", "migration.sql");
  const [, table] = /CREATE TABLE `(\w+)`/u.exec(await readFile(fifth, "utf8")) ?? [];
  if (table === undefined) throw new Error("version 1's fifth migration makes no table");
  return table;
};

describe("facts migrate, a pair by two authors (V21, V25, V26, V29, V34)", () => {
  it.each([
    ["sqlite", "evolu"],
    ["evolu", "sqlite"],
  ] as const)(
    "%s, then %s: each alone, every fact kept, each backup the store as it was",
    async (first, second) => {
      const workspace = await olderPair();
      const store = storeOf(workspace);
      const facts = { sqlite: await sqliteFacts(store), evolu: await evoluFacts(store) };
      expect(facts.sqlite).toHaveLength(2);
      const secrets = await secretsIn(store);
      for (const [now, other] of [
        [first, second],
        [second, first],
      ] as const) {
        const before = held(store);
        const run = await migrate(workspace, now);
        expect(run, run.stdout).toMatchObject({ code: 0 });
        for (const secret of secrets) expect(run.stdout + run.stderr).not.toContain(secret);
        // The other store's files, the same bytes.
        expect(only(held(store), FILES[other])).toEqual(only(before, FILES[other]));
        await backupIs(store, now, before);
        expect(await slices(workspace, now)).toMatchObject({ code: 0 });
        if (now === first) {
          expect((await slices(workspace)).stdout).toMatch(
            new RegExp(`STORE_OLDER: .*${second} lacks`, "u"),
          );
        }
      }
      expect(await sqliteFacts(store)).toEqual(facts.sqlite);
      expect(await evoluFacts(store)).toEqual(facts.evolu);
      const listed = await slices(workspace);
      expect(listed, listed.stdout).toMatchObject({ code: 0 });
      expect(listed.stdout).toMatch(/slice-001.*\n.*slice-002/u);
    },
    SPAWNS_MS,
  );
});

describe("facts migrate, stopped or failing on real files (V30, V31)", () => {
  it(
    "stopped before Evolu's version is written: still older, and run again, current",
    async () => {
      const workspace = await olderPair();
      const facts = await evoluFacts(storeOf(workspace));
      expect(await migrate(workspace, "evolu")).toMatchObject({ code: 0 });
      // As a stop before the config's rename leaves it: the databases brought up, the config not.
      await setBack(workspace, "evolu");
      await writeFile(`${configAt(workspace)}.new`, "{ part of");
      expect((await slices(workspace, "evolu")).stdout).toMatch(/STORE_OLDER/u);
      expect(await migrate(workspace, "evolu")).toMatchObject({ code: 0 });
      expect(await slices(workspace, "evolu")).toMatchObject({ code: 0 });
      expect(await evoluFacts(storeOf(workspace))).toEqual(facts);
      expect(await readdir(storeOf(workspace))).not.toContain("dalbo-store.json.new");
    },
    SPAWNS_MS,
  );

  it(
    "a migration that can't be applied: SQLite whole as it was, the step named, then run again",
    async () => {
      const workspace = await setUp("sqlite", VERSION_1.length - 1);
      const store = storeOf(workspace);
      const facts = await sqliteFacts(store);
      // The fifth's own table, there already, so its migration is refused.
      const table = await fifthsTable();
      onSqlite(workspace, `CREATE TABLE \`${table}\` (x)`);
      const before = tablesIn(store);
      const failed = await migrate(workspace);
      expect(failed.code).toBe(2);
      expect(failed.stdout).toMatch(
        /MIGRATE_FAILED: sqlite's migrations: .*\n {2}nothing was lost: run it again; as it was before: .*backups/u,
      );
      expect(tablesIn(store)).toEqual(before);
      onSqlite(workspace, `DROP TABLE \`${table}\``);
      expect(await migrate(workspace)).toMatchObject({ code: 0 });
      expect(await sqliteFacts(store)).toEqual(facts);
    },
    SPAWNS_MS,
  );
});

describe("a lost store's advice, followed (V41, V45; rule 11)", () => {
  it(
    "Evolu lost: filled for the runner, the other author's left for them, SQLite's facts all held",
    async () => {
      const workspace = await setUp("parity");
      const store = storeOf(workspace);
      const facts = await sqliteFacts(store);
      const secrets = await secretsIn(store);
      await rm(join(store, "dalbo-db-evolu"), { recursive: true });
      const copy = (author: string) =>
        dalbo(workspace, ["facts", "copy", ...viaRelay()], { DALBO_AUTHOR: author });
      expect((await copy("devalbo")).stdout).toMatch(/copied sliceAdded slice-001 .* to evolu/u);
      expect((await slices(workspace)).stdout).toMatch(/STORE_PARITY.*slice-002/su);
      expect(await copy("cl-x")).toMatchObject({ code: 0 });
      expect(await slices(workspace)).toMatchObject({ code: 0 });
      expect(await sqliteFacts(store)).toEqual(facts);
      for (const secret of await secretsIn(store)) expect(secrets).not.toContain(secret);
    },
    SPAWNS_MS,
  );

  it(
    "the one store lost: dalbo-store.json moved aside, then init makes an empty one",
    async () => {
      const workspace = await setUp("sqlite");
      await rm(sqliteIn(storeOf(workspace)));
      expect((await slices(workspace)).stdout).toMatch(/move dalbo-store\.json aside/u);
      await rename(configAt(workspace), join(workspace, "dalbo-store.json-aside"));
      expect((await slices(workspace)).stdout).toMatch(/STORE_NOT_SET_UP/u);
      expect(await init(workspace, "sqlite")).toMatchObject({ code: 0 });
      expect((await slices(workspace)).stdout).toMatch(/no slices/u);
    },
    SPAWNS_MS,
  );
});
