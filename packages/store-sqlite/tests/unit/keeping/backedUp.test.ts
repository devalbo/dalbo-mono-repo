import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { filePathSchema, TEN_SECONDS } from "dalbo-facts";
import { backedUpInOneStep } from "dalbo-store-sqlite";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";

/** A database that isn't dalbo's store, copied by SQLite's own backup (slice-062b, Design 8). */

/** One with two rows, open, in the mode Evolu's relay keeps its own in. */
const opened = () => {
  const folder = tempFolder("dalbo-backed-up-");
  const from = filePathSchema.parse(join(folder, "from.db"));
  const to = filePathSchema.parse(join(folder, "to.db"));
  const db = new DatabaseSync(from);
  db.exec(
    "PRAGMA journal_mode = WAL; CREATE TABLE t (id INTEGER PRIMARY KEY); INSERT INTO t VALUES (1), (2)",
  );
  return { db, from, to };
};

describe("a database copied in one step", () => {
  it("has what's committed, its -wal's too, and nothing of a write that's still going on", async () => {
    // Arrange
    const { db, from, to } = opened();
    db.exec("BEGIN IMMEDIATE; INSERT INTO t VALUES (3)");

    // Act
    await backedUpInOneStep(from, to, TEN_SECONDS.ms());

    // Assert
    db.close();
    using copy = new DatabaseSync(to, { readOnly: true });
    expect(copy.prepare("SELECT count(*) AS n FROM t").get()).toMatchObject({ n: 2 });
  });
});
