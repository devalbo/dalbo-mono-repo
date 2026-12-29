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

/** A row committed at every turn of the event loop, till it's turned off. */
const committing = (db: DatabaseSync) => {
  const state = { on: true };
  const commit = () => {
    if (!state.on) return;
    db.exec("INSERT INTO t DEFAULT VALUES");
    setImmediate(commit);
  };
  commit();
  return state;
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

  it("is finished though another connection commits all the while: in more steps, each commit would begin it again", async () => {
    // Arrange
    const { db, from, to } = opened();
    db.exec(
      "CREATE TABLE pad AS SELECT randomblob(4000) AS bytes FROM (WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 500) SELECT i FROM n)",
    );
    const writing = committing(db);

    // Act
    await backedUpInOneStep(from, to, TEN_SECONDS.ms());

    // Assert
    writing.on = false;
    db.close();
    using copy = new DatabaseSync(to, { readOnly: true });
    expect(copy.prepare("PRAGMA integrity_check").get()).toMatchObject({ integrity_check: "ok" });
  });
});
