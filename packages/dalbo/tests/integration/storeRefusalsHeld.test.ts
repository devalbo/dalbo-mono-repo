import type { ErrorCode } from "#src/commands/result.ts";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type FilePath, relayAddressSchema } from "dalbo-facts";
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
  sqlSchema,
} from "#tests/helpers/heldStores.ts";
import {
  dalbo,
  freshWorkspace,
  type RealRun,
  relayForTests,
  storeOf,
} from "#tests/helpers/realDalbo.ts";
import { sqliteIn, VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { makeVersionOne, VERSION_1_FACTS } from "#tests/helpers/older/versionOne.ts";
import { wsAt } from "dalbo-facts/shared-test";

/**
 * slice-003a2c's refusals and `init` on real files, through the real binary (cl-rv1's
 * verification): what a fake can't show, and the steps' own tests leave. Each names its V.
 */

const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));
const SPAWNS_MS = 120_000;
const viaRelay = relayForTests();
const slices = (workspace: FilePath, store: "" | "main" | "sqlite") =>
  dalbo(workspace, ["slices", ...viaRelay()], { ...AS, DALBO_STORE: store });

/** The backups beside the store: any that a refusal would make. */
const backupsIn = (workspace: FilePath) => readdir(join(workspace, "backups")).catch(() => []);

/**
 * Each trouble a command meets, made on a pair as `init` sets it up, and the code it's refused with.
 */
const TROUBLES: readonly (readonly [ErrorCode, (workspace: FilePath) => Promise<void> | void])[] = [
  ["STORE_NOT_SET_UP", (workspace) => rm(configAt(workspace))],
  [
    "STORE_OLDER",
    (workspace) => {
      onSqlite(
        workspace,
        sqlSchema.parse(
          "DELETE FROM __drizzle_migrations WHERE id = (SELECT max(id) FROM __drizzle_migrations)",
        ),
      );
    },
  ],
  [
    "STORE_DIVERGED",
    (workspace) => {
      onSqlite(
        workspace,
        sqlSchema.parse(
          `INSERT INTO __drizzle_migrations (hash, name) VALUES ('${"b".repeat(64)}', '20991231000000_draft')`,
        ),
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

/** What `facts migrate` puts right, where every other command is refused: its scenarios hold that (slice-062h, Design 3). */
const MIGRATE_MENDS = new Set<ErrorCode>(["STORE_OLDER", "STORE_MISSING"]);

/** `facts migrate` where it's refused too; none where it isn't. */
const migrates = async (workspace: FilePath, code: ErrorCode): Promise<readonly RealRun[]> => {
  if (MIGRATE_MENDS.has(code)) return [];
  const run = await dalbo(workspace, ["facts", "migrate"], AS);
  return [run];
};

describe("a refusal changes nothing but the lock file (V5, V7, V18, V42)", () => {
  it.each(TROUBLES)(
    "%s: a read, a write, and facts migrate where it mends nothing, each file the same after",
    async (code, trouble) => {
      const workspace = await setUp("parity");
      await trouble(workspace);
      const before = held(storeOf(workspace));
      const backups = await backupsIn(workspace);
      const read = await slices(workspace, "");
      const write = await dalbo(workspace, ["slice", "add", "--name", "x", ...viaRelay()], AS);
      const migrated = await migrates(workspace, code);
      const runs = [read, write, ...migrated];
      expect(new Set(runs.map((run) => run.code))).toStrictEqual(new Set([2]));
      for (const run of runs) expect(run.stdout).toMatch(new RegExp(`^dalbo: ${code}: `, "u"));
      for (const run of runs) expect(run.stderr).not.toMatch(/\n\s+at /u);
      expect(held(storeOf(workspace))).toStrictEqual(before);
      await expect(backupsIn(workspace)).resolves.toStrictEqual(backups);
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
      const listed = await slices(workspace, "");
      expect(listed.stdout).toMatch(/no dalbo-store\.json, and no store\n/u);
      expect(held(store)).toStrictEqual(before);
    },
    SPAWNS_MS,
  );
});

describe("init, on real files (V6, V14, V20)", () => {
  it(
    "finishes a pair whose init was stopped with only its SQLite made, changing no fact",
    async () => {
      const workspace = await freshWorkspace();
      await makeVersionOne(
        storeOf(workspace),
        "sqlite",
        NO_RELAY,
        VERSION_1.length,
        VERSION_1_FACTS,
      );
      const listed = await slices(workspace, "");
      expect(listed.stdout).toMatch(/STORE_NOT_SET_UP: .*it holds sqlite/u);
      const facts = await sqliteFacts(storeOf(workspace));
      expect(facts).toHaveLength(2);
      await expect(init(workspace, "parity")).resolves.toMatchObject({ code: 0 });
      const config = await configOf(workspace);
      expect(config.stores.map((entry) => entry.type).toSorted()).toStrictEqual([
        "evolu",
        "parity",
        "sqlite",
      ]);
      await expect(sqliteFacts(storeOf(workspace))).resolves.toStrictEqual(facts);
    },
    SPAWNS_MS,
  );

  it(
    "writes no secret in the config, and says none (V14)",
    async () => {
      const workspace = await freshWorkspace();
      const made = await init(workspace, "parity");
      const contents = await readFile(configAt(workspace), "utf8");
      const text = `${contents}${made.stdout}${made.stderr}`;
      const secrets = await secretsIn(storeOf(workspace));
      for (const secret of secrets) expect(text).not.toContain(secret);
    },
    SPAWNS_MS,
  );
});

/** The pair, its SQLite entry's id `main` and the pair's own `both`, as a person may write them. */
const otherIds = async (): Promise<FilePath> => {
  const workspace = await setUp("parity");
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
      const workspace = await otherIds();
      const listed = await slices(workspace, "");
      expect(listed.stdout).toMatch(/slice-001/u);
    },
    SPAWNS_MS,
  );

  // Built by slice-003a3, part 4: DALBO_STORE is read as the config's id (cl-rv1's msg 41).
  it(
    "opens the store DALBO_STORE names by its id",
    async () => {
      const workspace = await otherIds();
      const listed = await slices(workspace, "main");
      expect(listed.stdout).toMatch(/slice-001/u);
    },
    SPAWNS_MS,
  );

  it(
    "refuses a type that's no id here, naming the config's ids",
    async () => {
      const workspace = await otherIds();
      const refused = await slices(workspace, "sqlite");
      expect(refused.code).toBe(2);
      expect(refused.stdout).toMatch(/VALUE_INVALID: .*main.*evolu.*both/su);
    },
    SPAWNS_MS,
  );
});
