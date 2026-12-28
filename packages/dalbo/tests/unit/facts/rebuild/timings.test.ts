import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { create } from "node:vfs";
import { keepTimings, stopwatch, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { backupPathSchema } from "#src/facts/layout/backup.ts";
import { rebuildingIn } from "#src/facts/layout/rebuild.ts";
import {
  timestampSchema,
  storeFolderSchema,
  fileTextSchema,
  type FilePath,
  filePathSchema,
} from "dalbo-facts";
import { reviewHashSchema, type Steps } from "#src/facts/migrating/steps.ts";

/**
 * slice-022a, Design 1, measured in process (cl-albo1 msgs 382 and 402): the rebuild's own steps on a
 * `node:vfs` tree and on the real disk, and SQLite's own opening and writing in a temp file and in
 * `:memory:`, each run many times. Kept beside the reports, never asserted on: a reading, not a check.
 */

const RUNS = 30;

const STEPS: Steps = {
  madeAt: timestampSchema.parse("2026-12-16T00:00:00.000Z"),
  hash: reviewHashSchema.parse("0123456789ab"),
  stores: ["sqlite"],
  rebuilt: [],
  moving: null,
};

/** A store folder under `home`, with SQLite's old files and the new ones built beside it. */
const seeded = (home: FilePath) => {
  const folder = storeFolderSchema.parse(join(home, "store"));
  const importing = join(folder, "dalbo-store-importing");
  mkdirSync(importing, { recursive: true });
  for (const name of ["dalbo-db.sqlite", "dalbo-db.sqlite-wal"]) {
    writeFileSync(join(folder, name), Buffer.alloc(64 * 1024, 1));
    writeFileSync(join(importing, name), Buffer.alloc(64 * 1024, 2));
  }
  writeFileSync(join(folder, "dalbo-store.json"), "the config");
  return { folder, aside: backupPathSchema.parse(join(home, "backups", `aside`)) };
};

/** The rebuild's three steps in `home`, each timed under `where`. */
const rebuildIn = async (
  watch: ReturnType<typeof stopwatch>,
  where: "memory" | "disk",
  home: FilePath,
) => {
  const { folder, aside } = seeded(home);
  const rebuilding = rebuildingIn(folder);
  const made = {
    oldZip: Buffer.alloc(32 * 1024, 3),
    newZip: Buffer.alloc(32 * 1024, 4),
    review: fileTextSchema.parse("r"),
  };
  await watch.step(`${where}: write`, () => rebuilding.write({ ...made, steps: STEPS }));
  await watch.step(`${where}: moves`, () => rebuilding.moves({ store: "sqlite", aside }));
  await watch.step(`${where}: remove`, () => rebuilding.remove());
};

/** SQLite opened at `path`, a table made, 100 rows written in one transaction, then closed. */
const sqliteAt = (path: FilePath | ":memory:"): void => {
  const db = new DatabaseSync(path);
  db.exec("create table facts (id integer primary key, body text)");
  const insert = db.prepare("insert into facts (body) values (?)");
  db.exec("begin");
  for (const row of Array.from({ length: 100 }).keys()) insert.run(`row ${String(row)}`);
  db.exec("commit");
  db.close();
};

describe("slice-022a, Design 1: measured in process (kept, never asserted on)", () => {
  it("times the rebuild's steps in memory and on disk, and SQLite in a file and in :memory:", async () => {
    // Arrange
    const watch = stopwatch();

    // Act
    for (const run of Array.from({ length: RUNS }).keys()) {
      const mount = create();
      mount.mount();
      await rebuildIn(
        watch,
        "memory",
        filePathSchema.parse(join(mount.mountPoint, `home-${String(run)}`)),
      );
      mount.unmount();
      const disk = tempFolder("dalbo-timed-");
      await rebuildIn(watch, "disk", filePathSchema.parse(disk));
      await watch.step("sqlite: a temp file", () => {
        sqliteAt(filePathSchema.parse(join(disk, "timed.sqlite")));
        return Promise.resolve();
      });
      await watch.step("sqlite: :memory:", () => {
        sqliteAt(":memory:");
        return Promise.resolve();
      });
    }
    keepTimings(
      join(import.meta.dirname, "..", "..", "..", ".."),
      import.meta.filename,
      watch.kept(),
    );

    // Assert
    expect(watch.kept()).toHaveLength(RUNS * 8);
  });
});
