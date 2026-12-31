import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import type { FilePath } from "dalbo-facts";
import { OLDER_ZIP } from "#tests/helpers/older/olderZip.ts";
import { dalbo, freshWorkspace, storeOf } from "#tests/helpers/realDalbo.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";

/**
 * What slice-003a2a's release changes beside `facts migrate` (cl-rv1's verification, V30, V31): the
 * repo's name written by `init`, and a zip from before the release refused. Through the real binary.
 */

const SPAWNS_MS = 120_000;

const init = async (workspace: FilePath, kind: "sqlite" | "parity"): Promise<void> => {
  const run = await dalbo(workspace, ["init", "--store", kind, "--author", "devalbo"], {});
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
  await expect(dalbo(workspace, ["slices", "--author", "devalbo"], {})).resolves.toMatchObject({
    code: 0,
  });
};

describe("V30: init writes the repo's name (names.md, repoNamed)", () => {
  it.each(["sqlite", "parity"] as const)(
    "%s: once for a new store, not again for the same name, again for another",
    async (kind) => {
      const workspace = await freshWorkspace();
      await init(workspace, kind);
      expect(namesIn(workspace)).toStrictEqual(["dalbo-mono-repo"]);
      await init(workspace, kind);
      expect(namesIn(workspace)).toStrictEqual(["dalbo-mono-repo"]);
      await writeFile(join(workspace, "package.json"), JSON.stringify({ name: "another-name" }));
      await init(workspace, kind);
      expect(namesIn(workspace)).toStrictEqual(["dalbo-mono-repo", "another-name"]);
      await agreed(workspace);
    },
    SPAWNS_MS,
  );
});

describe("V31: a zip from before this release (migration.md, the way back)", () => {
  it(
    "given to facts import: refused, IMPORT_OLDER, no store made",
    async () => {
      const workspace = await freshWorkspace();
      await writeFile(join(workspace, "older.zip"), OLDER_ZIP);
      const run = await dalbo(
        workspace,
        ["facts", "import", "older.zip", "--author", "devalbo"],
        {},
      );
      // The migration the zip was written at, version 1's fifth, so a person knows which dalbo reads it.
      expect(run.code).toBe(2);
      expect(run.stdout).toMatch(/^dalbo: IMPORT_OLDER: .*20261206171733_facts\n/u);
      expect(run.stdout).toContain('docs/guide/stores.md, "A store from before 2026-12-14"');
      for (const made of ["dalbo-store.json", "dalbo-db.sqlite", "dalbo-db-evolu"]) {
        expect(existsSync(join(storeOf(workspace), made)), made).toBe(false);
      }
    },
    SPAWNS_MS,
  );
});

describe("V5b: a value over its maximum, refused through a command (Design 3)", () => {
  it(
    "slice add with a name of 1,000 characters: VALUE_INVALID, both numbers, nothing written (within slice-012a's command most, A4)",
    async () => {
      const workspace = await freshWorkspace();
      await init(workspace, "parity");
      const name = "n".repeat(1000);
      const run = await dalbo(
        workspace,
        ["slice", "add", "--name", name, "--author", "devalbo"],
        {},
      );
      expect(run.code).toBe(2);
      const words = run.stdout + run.stderr;
      expect(words).toMatch(/VALUE_INVALID: --name is 1,000 characters, and the most is [\d,]+\n/u);
      expect(words).not.toContain(name);
      const listed = await dalbo(workspace, ["slices", "--author", "devalbo"], {});
      expect(listed.stdout).toBe("dalbo: no slices\n");
    },
    SPAWNS_MS,
  );
});
