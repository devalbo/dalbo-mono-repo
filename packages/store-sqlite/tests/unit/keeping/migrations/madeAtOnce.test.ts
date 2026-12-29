import { DatabaseSync } from "node:sqlite";
import { durationMsSchema, type LockWait, StoreLocked, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, makeSqliteStore, type SqliteFile } from "dalbo-store-sqlite";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { openedSqlite } from "#src/sqliteFile.ts";
import { migrated } from "#src/transactions.ts";
import { beginningStore } from "#tests/helpers/busyStores.ts";
import { LISTS } from "#tests/helpers/listed.ts";
import { madeFile, unmadeFile } from "#tests/helpers/madeFile.ts";

/** A store made by two at once: they end with one, and neither is refused (slice-062d, STORE-05). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const A_WHILE = durationMsSchema.parse(300);

/** What the file is, and which migrations it has. */
const seenIn = (file: SqliteFile) => {
  using db = new DatabaseSync(file, { readOnly: true });
  const names = db.prepare("SELECT name FROM __drizzle_migrations ORDER BY id").all();
  return {
    journal: db.prepare("PRAGMA journal_mode").get()?.journal_mode,
    names: names.map(({ name }) => name),
  };
};
const WHOLE = { journal: "wal", names: LISTS.own.map(({ name }) => name) };

describe("a store made while another has begun a write on its new file", () => {
  it("is refused at once by one that waits for nothing", async () => {
    // Arrange
    const file = unmadeFile();
    const other = await beginningStore(file, A_WHILE);

    // Act
    const making = () => {
      makeSqliteStore(DALBO_SQLITE, file, waitOf(0), NODE_TIMING);
    };

    // Assert
    expect(making).toThrow(StoreLocked);
    await other.kill();
  });

  it("waits for the other, and is made", async () => {
    // Arrange
    const file = unmadeFile();
    const other = await beginningStore(file, A_WHILE);

    // Act
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);

    // Assert
    expect(seenIn(file)).toStrictEqual(WHOLE);
    await other.release();
  });

  it("is refused once its wait is over, and not before, where the other doesn't let go", async () => {
    // Arrange
    const file = unmadeFile();
    const other = await beginningStore(file, durationMsSchema.parse(TEN_SECONDS.ms()));
    const from = performance.now();

    // Act
    const making = () => {
      makeSqliteStore(DALBO_SQLITE, file, waitOf(A_WHILE), NODE_TIMING);
    };

    // Assert: a timer may be 1 ms early.
    expect(making).toThrow(StoreLocked);
    expect(performance.now() - from).toBeGreaterThanOrEqual(A_WHILE - 1);
    await other.kill();
  });
});

/** `migrated` on a new file, `meanwhile` run once: when it has read which are done, and hasn't begun to run the rest. */
const migratedWith = (file: SqliteFile, lockWait: LockWait, meanwhile: () => void): void => {
  const waitMs = lockWait.ms();
  using client = openedSqlite(file, { waitMs, readOnly: false });
  client.exec("PRAGMA journal_mode = WAL");
  const prepare = client.prepare.bind(client);
  const once = vi.fn<() => void>(meanwhile);
  vi.spyOn(client, "prepare").mockImplementation((words) => {
    if (words === "BEGIN" && once.mock.calls.length === 0) once();
    return prepare(words);
  });
  try {
    migrated(client, DALBO_SQLITE, { file, waitMs, timing: NODE_TIMING });
  } finally {
    expect(once).toHaveBeenCalledTimes(1);
  }
};

describe("a store another makes once this one has read which migrations are done", () => {
  it("is found made, each migration there once", () => {
    // Arrange
    const file = unmadeFile();

    // Act
    migratedWith(file, TEN_SECONDS, () => {
      makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    });

    // Assert
    expect(seenIn(file)).toStrictEqual(WHOLE);
  });

  it("is refused, and not tried again, where the other only holds it", () => {
    // Arrange
    const file = unmadeFile();
    using other = new DatabaseSync(file);
    const from = performance.now();

    // Act
    const migrating = () => {
      migratedWith(file, waitOf(A_WHILE), () => {
        other.exec("BEGIN IMMEDIATE");
      });
    };

    // Assert
    expect(migrating).toThrow(StoreLocked);
    expect(performance.now() - from).toBeLessThan(2 * A_WHILE);
  });

  it("changes nothing where it's made already", () => {
    // Arrange
    const file = madeFile();

    // Act
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);

    // Assert
    expect(seenIn(file)).toStrictEqual(WHOLE);
  });
});
