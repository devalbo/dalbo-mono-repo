import { describe, expect, it } from "vitest";
import { onSqlite } from "../helpers/heldStores.ts";
import { refusedInWords, SPAWNS_MS, versionOneIn } from "../helpers/olderStores.ts";
import { dalbo, freshWorkspace } from "../helpers/realDalbo.ts";
import { reviewedRun, reviewHash, reviewRun, storeFilesOf } from "../helpers/rebuilt.ts";

/**
 * What slice-003a2a's `facts migrate` refuses between its two runs, and a value over its maximum
 * (cl-rv1's verification, V28, V29, V5b). Through the real binary. Each expected to fail until
 * slice-003a2a's code is there.
 */

describe("V28: only what was reviewed is rebuilt (migration.md 3)", () => {
  const OTHER = "0".repeat(64);

  it.fails(
    "a hash that isn't the one reviewed: refused, nothing changed",
    async () => {
      const workspace = await versionOneIn("sqlite");
      const hash = await reviewHash(workspace);
      const before = await storeFilesOf(workspace);
      const other = OTHER.slice(0, hash.length);
      refusedInWords(await reviewedRun(workspace, "sqlite", other));
      expect(await storeFilesOf(workspace)).toEqual(before);
    },
    SPAWNS_MS,
  );

  it.fails(
    "a store written to since the first run: refused, nothing changed, and reviewed again",
    async () => {
      const workspace = await versionOneIn("sqlite");
      const hash = await reviewHash(workspace);
      // As an older dalbo's write would: this one refuses a store it finds older.
      onSqlite(workspace, "DELETE FROM slice WHERE slice = 'slice-002'");
      const before = await storeFilesOf(workspace);
      refusedInWords(await reviewedRun(workspace, "sqlite", hash));
      expect(await storeFilesOf(workspace)).toEqual(before);
      expect(await reviewHash(workspace)).not.toBe(hash);
    },
    SPAWNS_MS,
  );

  it.fails(
    "--reviewed with no first run: refused, nothing changed",
    async () => {
      const workspace = await versionOneIn("sqlite");
      const before = await storeFilesOf(workspace);
      refusedInWords(await reviewedRun(workspace, "sqlite", OTHER));
      expect(await storeFilesOf(workspace)).toEqual(before);
    },
    SPAWNS_MS,
  );
});

describe("V29: a pair whose two stores hold different rows", () => {
  it.fails(
    "refused at the first run, MIGRATE_STORES_DIFFER, nothing changed",
    async () => {
      const workspace = await versionOneIn("parity");
      onSqlite(workspace, "DELETE FROM slice WHERE slice = 'slice-002'");
      const before = await storeFilesOf(workspace);
      const run = await reviewRun(workspace);
      expect(run.stdout).toMatch(/^dalbo: MIGRATE_STORES_DIFFER: /u);
      expect(run.code).toBe(2);
      expect(await storeFilesOf(workspace)).toEqual(before);
    },
    SPAWNS_MS,
  );
});

describe("V5b: a value over its maximum, refused through a command (Design 3)", () => {
  it.fails(
    "slice add with a name of 100,000 characters: VALUE_INVALID, both numbers, nothing written",
    async () => {
      const workspace = await freshWorkspace();
      const set = await dalbo(workspace, ["init", "--store", "parity", "--author", "devalbo"]);
      expect(set.code).toBe(0);
      const name = "n".repeat(100_000);
      const run = await dalbo(workspace, ["slice", "add", "--name", name, "--author", "devalbo"]);
      expect(run.code).toBe(2);
      const words = run.stdout + run.stderr;
      expect(words).toMatch(
        /VALUE_INVALID: --name is 100,000 characters, and the most is [\d,]+\n/u,
      );
      expect(words).not.toContain(name);
      const listed = await dalbo(workspace, ["slices", "--author", "devalbo"]);
      expect(listed.stdout).toBe("dalbo: no slices\n");
    },
    SPAWNS_MS,
  );
});
