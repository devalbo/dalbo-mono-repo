import { readMigrations } from "#src/keeping/migrations.ts";
import { openedSqlite } from "#src/sqliteFile.ts";
import { NODE_TIMING, snapshot, waitOf } from "dalbo-facts/shared-test";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { churningStore, holdingStore } from "#tests/helpers/busyStores.ts";
import { fileOfFour, LISTS } from "#tests/helpers/listed.ts";
import { emptyPlace, unmadeFile } from "#tests/helpers/madeFile.ts";
import { TEN_SECONDS } from "dalbo-facts";

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const VERSION_1 = LISTS.five;

describe("a store's list, read changing nothing in its folder (choice 1; V8)", () => {
  it("reads a store closed cleanly", async () => {
    // Arrange
    const { folder, file } = fileOfFour();
    const before = snapshot(folder);

    // Act, Assert
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).resolves.toStrictEqual({
      migrations: LISTS.four,
    });
    expect(snapshot(folder)).toStrictEqual(before);
  });

  it("reads what's only in the -wal of a store another process holds open", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const held = await holdingStore(file, VERSION_1);

    // Act, Assert
    try {
      const before = snapshot(folder);
      expect(Object.keys(before).toSorted()).toStrictEqual([
        "dalbo-db.sqlite",
        "dalbo-db.sqlite-shm",
        "dalbo-db.sqlite-wal",
      ]);
      await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).resolves.toStrictEqual({
        migrations: VERSION_1,
      });
      expect(snapshot(folder)).toStrictEqual(before);
    } finally {
      await held.release();
    }
  });
});

describe("a store's list, from a -wal alone, an empty file, or what isn't one", () => {
  it("reads a -wal with no -shm beside it from a copy, making neither", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const live = unmadeFile();
    const held = await holdingStore(live, VERSION_1);
    copyFileSync(live, file);
    copyFileSync(`${live}-wal`, `${file}-wal`);
    await held.release();
    const before = snapshot(folder);

    // Act, Assert
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).resolves.toStrictEqual({
      migrations: VERSION_1,
    });
    expect(snapshot(folder)).toStrictEqual(before);
  });

  it("reads an empty file as a list of none: its making was stopped", async () => {
    // Arrange
    const { folder, file } = emptyPlace();
    writeFileSync(file, "");

    // Act, Assert
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).resolves.toStrictEqual({
      migrations: [],
    });
    expect(
      Object.entries(snapshot(folder)).map(([name, at]) => [name, at.split(" ")[0]]),
    ).toStrictEqual([["dalbo-db.sqlite", "0"]]);
  });
});

describe("a store's list, from what isn't one", () => {
  it("refuses at once, in SQLite's words, what isn't a database or isn't a file (F2)", async () => {
    // Arrange
    const file = unmadeFile();
    writeFileSync(file, "not a database, but long enough to have a header's worth of bytes in it.");

    // Act, Assert
    await expect(readMigrations(file, waitOf(1000), NODE_TIMING)).resolves.toStrictEqual({
      unreadable: "file is not a database",
      problem: { is: "sqlite", number: 26 },
    });

    // Arrange
    rmSync(file);
    mkdirSync(file);
    const started = Date.now();

    // Act, Assert
    await expect(readMigrations(file, waitOf(1000), NODE_TIMING)).resolves.toHaveProperty(
      "unreadable",
    );
    expect(Date.now() - started).toBeLessThan(500);
  });
});

describe("a store's list, read beside a busy store (choice 1)", () => {
  it("leaves this process able to write the file, another holding it open", async () => {
    // Arrange
    const file = unmadeFile();
    const holding = await holdingStore(file, VERSION_1);

    // Act, Assert
    try {
      await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).resolves.toStrictEqual({
        migrations: VERSION_1,
      });
      // SQLite shares a file's -shm between a process's connections: one left open to read makes the next read-only.
      using writer = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
      writer.exec("BEGIN IMMEDIATE; ROLLBACK");
    } finally {
      await holding.release();
    }
  });

  it("reads beside a process that writes, checkpoints, closes and opens without pause", async () => {
    // Arrange
    const file = unmadeFile();
    const churning = await churningStore(file, VERSION_1);

    // Act, Assert
    try {
      const until = Date.now() + 1000;
      const reads = [];
      while (Date.now() < until) {
        const read = await readMigrations(file, TEN_SECONDS, NODE_TIMING);
        reads.push(read);
      }
      expect(reads.length).toBeGreaterThan(10);
      expect(reads).toStrictEqual(reads.map(() => ({ migrations: VERSION_1 })));
    } finally {
      await churning.release();
    }
  });
});
