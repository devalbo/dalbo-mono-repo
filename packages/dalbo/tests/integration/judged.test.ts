import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { type FilePath, filePathSchema, storeFolderSchema } from "dalbo-facts";
import {
  dalbo,
  freshWorkspace,
  relayForTests,
  setUpWorkspace,
  setUpWorkspaceIn,
  storeOf,
} from "#tests/helpers/realDalbo.ts";
import { lockHolder } from "#tests/helpers/locks/lockHolder.ts";

/** Each case spawns dalbo three times, one of them making the pair. */
const SPAWNS_MS = 60_000;
const viaRelay = relayForTests();
const AS = { DALBO_AUTHOR: "devalbo" };

/** Just what the test changes in the config, the rest kept as it was. */
const configFileSchema = z.looseObject({
  stores: z.array(
    z.looseObject({ id: z.string(), version: z.looseObject({ name: z.string() }).optional() }),
  ),
});

const configAt = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(storeOf(workspace), "dalbo-store.json"));

/** The config with Evolu's `version` named `name`, as a newer or older dalbo's. */
const evoluAt = async (
  workspace: FilePath,
  name: "20261206040501_facts" | "20261213000000_draft",
): Promise<void> => {
  const text = await readFile(configAt(workspace), "utf8");
  const config = configFileSchema.parse(JSON.parse(text));
  for (const entry of config.stores) {
    if (entry.id === "evolu" && entry.version !== undefined) entry.version.name = name;
  }
  await writeFile(configAt(workspace), JSON.stringify(config));
};

/** Makes a store's trouble in a workspace. */
type Trouble = (workspace: FilePath) => Promise<void>;

/** Evolu's trouble, made on real files. */
const EVOLU_TROUBLE: Readonly<Record<"older" | "diverged" | "missing", Trouble>> = {
  older: (workspace) => evoluAt(workspace, "20261206040501_facts"),
  diverged: (workspace) => evoluAt(workspace, "20261213000000_draft"),
  missing: (workspace) => rm(join(storeOf(workspace), "dalbo-db-evolu"), { recursive: true }),
};

/** SQLite's trouble, made on real files. */
const SQLITE_TROUBLE: Readonly<Record<"older" | "diverged" | "missing" | "unreadable", Trouble>> = {
  older: (workspace) => {
    const db = new DatabaseSync(join(storeOf(workspace), "dalbo-db.sqlite"));
    db.exec(
      "DELETE FROM __drizzle_migrations WHERE id = (SELECT max(id) FROM __drizzle_migrations)",
    );
    db.close();
    return Promise.resolve();
  },
  diverged: (workspace) => {
    const db = new DatabaseSync(join(storeOf(workspace), "dalbo-db.sqlite"));
    db.exec(
      `INSERT INTO __drizzle_migrations (hash, created_at, name) VALUES ('${"b".repeat(64)}', 0, '20261213000000_draft')`,
    );
    db.close();
    return Promise.resolve();
  },
  missing: (workspace) => rm(join(storeOf(workspace), "dalbo-db.sqlite")),
  unreadable: (workspace) =>
    writeFile(join(storeOf(workspace), "dalbo-db.sqlite"), "x".repeat(200)),
};

const ADD = ["slice", "add", "--name", "a slice"];

describe("one of the pair not stopped by the other's trouble (V44; Done when 9)", () => {
  it.each(Object.entries(EVOLU_TROUBLE))(
    "SQLite alone lists and writes beside an Evolu %s, and the pair is refused",
    async (_, trouble) => {
      const workspace = await setUpWorkspace("parity");
      await trouble(workspace);
      const alone = { ...AS, DALBO_STORE: "sqlite" };
      await expect(dalbo(workspace, [...ADD, ...viaRelay()], alone)).resolves.toMatchObject({
        code: 0,
      });
      const ran = await dalbo(workspace, ["slices"], alone);
      expect(ran.stdout).toMatch(/slice-001/u);
      await expect(dalbo(workspace, ["slices", ...viaRelay()], AS)).resolves.toMatchObject({
        code: 2,
      });
    },
    SPAWNS_MS,
  );

  it.each(Object.entries(SQLITE_TROUBLE))(
    "Evolu alone lists and writes beside a SQLite %s, and the pair is refused",
    async (_, trouble) => {
      const workspace = await setUpWorkspace("parity");
      await trouble(workspace);
      const alone = { ...AS, DALBO_STORE: "evolu" };
      await expect(dalbo(workspace, [...ADD, ...viaRelay()], alone)).resolves.toMatchObject({
        code: 0,
      });
      const ran = await dalbo(workspace, ["slices", ...viaRelay()], alone);
      expect(ran.stdout).toMatch(/slice-001/u);
      await expect(dalbo(workspace, ["slices", ...viaRelay()], AS)).resolves.toMatchObject({
        code: 2,
      });
    },
    SPAWNS_MS,
  );
});

describe("an open during another's init (Design 1: an open that changes nothing doesn't take the lock)", () => {
  it(
    "isn't kept waiting: refused as not set up before the config, and opened after it",
    async () => {
      const workspace = await freshWorkspace();
      await mkdir(storeOf(workspace), { recursive: true });
      const held = await lockHolder(storeFolderSchema.parse(storeOf(workspace)));
      const before = await dalbo(workspace, ["slices"], AS);
      await held.release();
      expect(before).toMatchObject({ code: 2 });
      expect(before.stdout).toMatch(/STORE_NOT_SET_UP/u);
      await setUpWorkspaceIn(workspace, "parity");
      const again = await lockHolder(storeFolderSchema.parse(storeOf(workspace)));
      const after = await dalbo(workspace, ["slices", ...viaRelay()], AS);
      await again.release();
      expect(after).toMatchObject({ code: 0 });
    },
    SPAWNS_MS,
  );
});
