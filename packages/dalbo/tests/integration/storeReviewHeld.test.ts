import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { onSqlite, sqlSchema } from "#tests/helpers/heldStores.ts";
import {
  AUTHORS,
  refusedAs,
  ROWS,
  SPAWNS_MS,
  versionOneIn,
} from "#tests/helpers/older/olderStores.ts";
import { dalbo, freshWorkspace } from "#tests/helpers/realDalbo.ts";
import {
  migrateEach,
  readsExpected,
  readsOf,
  rebuild,
  reviewedArgs,
  reviewedRun,
  reviewHash,
  reviewRun,
  storeFilesOf,
} from "#tests/helpers/rebuilt.ts";

/**
 * What slice-003a2a's `facts migrate` refuses between its two runs, and a value over its maximum
 * (cl-rv1's verification, V28, V29, V5b, and V12 on a store
 * behind version 1's last migration). Through the real binary. Each expected to fail until
 * slice-003a2a's code is there.
 */

const OTHER = "0".repeat(64);
const WITHOUT_SLICE_002 = sqlSchema.parse("DELETE FROM slice WHERE slice = 'slice-002'");

describe("V28: only what was reviewed is rebuilt (migration.md 3)", () => {
  it(
    "a hash that isn't the one reviewed: refused, nothing changed",
    async () => {
      const workspace = await versionOneIn("sqlite");
      const hash = await reviewHash(workspace, "");
      const before = await storeFilesOf(workspace);
      const other = OTHER.slice(0, hash.length);
      refusedAs(
        await reviewedRun(workspace, "sqlite", other),
        "MIGRATE_NOT_REVIEWED",
        `${other} isn't the review in `,
      );
      await expect(storeFilesOf(workspace)).resolves.toStrictEqual(before);
    },
    SPAWNS_MS,
  );

  it(
    "a store written to since the first run: refused, nothing changed, and reviewed again",
    async () => {
      const workspace = await versionOneIn("sqlite");
      const hash = await reviewHash(workspace, "");
      // As an older dalbo's write would: this one refuses a store it finds older.
      onSqlite(workspace, WITHOUT_SLICE_002);
      const before = await storeFilesOf(workspace);
      refusedAs(
        await reviewedRun(workspace, "sqlite", hash),
        "MIGRATE_STORE_CHANGED",
        "sqlite was written to since the review made at ",
      );
      await expect(storeFilesOf(workspace)).resolves.toStrictEqual(before);
      await expect(reviewHash(workspace, "")).resolves.not.toBe(hash);
    },
    SPAWNS_MS,
  );
});

describe("V28: no review yet, and a pair rebuilt from one (migration.md 3)", () => {
  it(
    "--reviewed with no first run: refused, nothing changed",
    async () => {
      const workspace = await versionOneIn("sqlite");
      const before = await storeFilesOf(workspace);
      refusedAs(
        await reviewedRun(workspace, "sqlite", OTHER),
        "MIGRATE_NOT_STARTED",
        "there's nothing reviewed to build from in ",
      );
      await expect(storeFilesOf(workspace)).resolves.toStrictEqual(before);
    },
    SPAWNS_MS,
  );

  it(
    "a first run with DALBO_STORE set takes both; --reviewed with none is refused; a first run with one rebuilt, refused",
    async () => {
      const workspace = await versionOneIn("parity");
      const hash = await reviewHash(workspace, "sqlite");
      const ran = await dalbo(workspace, reviewedArgs(hash));
      refusedAs(ran, "STORE_REQUIRED", "");
      await rebuild(workspace, "sqlite", hash);
      const before = await storeFilesOf(workspace);
      refusedAs(
        await reviewRun(workspace, ""),
        "MIGRATE_HALF_DONE",
        "sqlite is rebuilt already, from the review made at ",
      );
      await expect(storeFilesOf(workspace)).resolves.toStrictEqual(before);
      await rebuild(workspace, "evolu", hash);
    },
    SPAWNS_MS,
  );
});

describe("V29: a pair whose two stores hold different rows", () => {
  it(
    "refused at the first run, MIGRATE_STORES_DIFFER, nothing changed",
    async () => {
      const workspace = await versionOneIn("parity");
      onSqlite(workspace, WITHOUT_SLICE_002);
      const before = await storeFilesOf(workspace);
      refusedAs(
        await reviewRun(workspace, ""),
        "MIGRATE_STORES_DIFFER",
        "sqlite and evolu don't hold the same rows: 0 only in sqlite, 1 only in evolu",
      );
      await expect(storeFilesOf(workspace)).resolves.toStrictEqual(before);
    },
    SPAWNS_MS,
  );
});

describe("V5b: a value over its maximum, refused through a command (Design 3)", () => {
  it(
    "slice add with a name of 1,000 characters: VALUE_INVALID, both numbers, nothing written (within slice-012a's command most, A4)",
    async () => {
      const workspace = await freshWorkspace();
      const set = await dalbo(workspace, ["init", "--store", "parity", "--author", "devalbo"]);
      expect(set.code).toBe(0);
      const name = "n".repeat(1000);
      const run = await dalbo(workspace, ["slice", "add", "--name", name, "--author", "devalbo"]);
      expect(run.code).toBe(2);
      const words = run.stdout + run.stderr;
      expect(words).toMatch(/VALUE_INVALID: --name is 1,000 characters, and the most is [\d,]+\n/u);
      expect(words).not.toContain(name);
      const listed = await dalbo(workspace, ["slices", "--author", "devalbo"]);
      expect(listed.stdout).toBe("dalbo: no slices\n");
    },
    SPAWNS_MS,
  );
});

describe("V12: a store behind version 1's last migration, rebuilt as any version-1 store (cl-vk7's 1)", () => {
  it(
    "SQLite at version 1's fourth: reviewed and rebuilt, every row read, the table it lacked as no rows",
    async () => {
      const workspace = await versionOneIn("sqlite", VERSION_1.length - 1);
      await migrateEach(workspace, "sqlite");
      const reads = await readsOf(workspace, "sqlite", AUTHORS);
      expect(reads).toStrictEqual(readsExpected(ROWS, "sqlite", AUTHORS));
    },
    SPAWNS_MS,
  );
});
