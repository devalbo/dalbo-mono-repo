import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { OLDER_ZIP } from "../helpers/olderZip.ts";
import { refusedAs } from "../helpers/olderStores.ts";
import { dalbo, freshWorkspace, storeOf } from "../helpers/realDalbo.ts";
import { migrateEach } from "../helpers/rebuilt.ts";
import { sqliteIn } from "../helpers/storeFiles.ts";
import { makeVersionOne } from "../helpers/versionOne.ts";

/**
 * What slice-003a2a's release changes beside `facts migrate` (cl-rv1's verification, V30, V31): the
 * repo's name written by `init`, and a zip from before the release refused. Through the real binary.
 * Each expected to fail until slice-003a2a's code is there.
 */

const SPAWNS_MS = 120_000;

/** Never reached: Evolu writes to its own files, with no relay. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

const init = async (workspace: FilePath, kind: "sqlite" | "parity"): Promise<void> => {
  const run = await dalbo(workspace, ["init", "--store", kind, "--author", "devalbo"]);
  expect(run.code, run.stdout + run.stderr).toBe(0);
};

/** Each name the store says the repo has gone by, oldest first. */
const namesIn = (workspace: FilePath): readonly unknown[] => {
  const db = new DatabaseSync(sqliteIn(storeOf(workspace)), { readOnly: true });
  try {
    const rows = db.prepare("SELECT * FROM repo_named ORDER BY at_time").all();
    return rows.map((row) => row["repo_name"]);
  } finally {
    db.close();
  }
};

/** The pair's two stores agree, or `slices` would be refused. */
const agreed = async (workspace: FilePath): Promise<void> => {
  expect(await dalbo(workspace, ["slices", "--author", "devalbo"])).toMatchObject({ code: 0 });
};

describe("V30: init writes the repo's name (names.md, repoNamed)", () => {
  it.fails.each(["sqlite", "parity"] as const)(
    "%s: once for a new store, not again for the same name, again for another",
    async (kind) => {
      const workspace = await freshWorkspace();
      await init(workspace, kind);
      expect(namesIn(workspace)).toEqual(["dalbo-mono-repo"]);
      await init(workspace, kind);
      expect(namesIn(workspace)).toEqual(["dalbo-mono-repo"]);
      await writeFile(join(workspace, "package.json"), JSON.stringify({ name: "another-name" }));
      await init(workspace, kind);
      expect(namesIn(workspace)).toEqual(["dalbo-mono-repo", "another-name"]);
      await agreed(workspace);
    },
    SPAWNS_MS,
  );

  it.fails(
    "a store brought up from version 1 has none, and init writes it",
    async () => {
      const workspace = await freshWorkspace();
      await makeVersionOne(storeOf(workspace), "parity", NO_RELAY);
      await init(workspace, "parity");
      await migrateEach(workspace, "parity");
      expect(namesIn(workspace)).toEqual([]);
      await init(workspace, "parity");
      expect(namesIn(workspace)).toEqual(["dalbo-mono-repo"]);
      await agreed(workspace);
    },
    SPAWNS_MS,
  );
});

describe("V31: a zip from before this release (migration.md, the way back)", () => {
  it.fails(
    "given to facts import: refused, IMPORT_OLDER, no store made",
    async () => {
      const workspace = await freshWorkspace();
      await writeFile(join(workspace, "older.zip"), OLDER_ZIP);
      const run = await dalbo(workspace, ["facts", "import", "older.zip", "--author", "devalbo"]);
      // The migration the zip was written at, version 1's fifth, so a person knows which dalbo reads it.
      refusedAs(run, "IMPORT_OLDER", "20261206171733_facts");
      expect(run.stdout).toContain("facts migrate");
      for (const made of ["dalbo-store.json", "dalbo-db.sqlite", "dalbo-db-evolu"]) {
        expect(existsSync(join(storeOf(workspace), made)), made).toBe(false);
      }
    },
    SPAWNS_MS,
  );
});
