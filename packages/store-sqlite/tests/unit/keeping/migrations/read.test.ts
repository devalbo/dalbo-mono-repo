import { StoreUnwritable } from "dalbo-store-interface";
import { openedSqlite, DALBO_SQLITE, makeSqliteStore } from "dalbo-store-sqlite";
import { NODE_TIMING, scratchFolder, snapshot, waitOf } from "dalbo-facts/shared-test";
import { chmodSync, copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { knownMigrations, listOfCopy, readMigrations } from "#src/facts/layout/migrations.ts";
import { VERSION_1, VERSION_4 } from "#tests/helpers/storeConfigs.ts";
import { churningStore, holdingStore, storeWithList } from "#tests/helpers/sqlite/sqliteFiles.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { TEN_SECONDS } from "dalbo-facts";

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const FOUR = VERSION_1.slice(0, 4);

describe("this dalbo's migrations", () => {
  it("are version 1's five, the sixth, the seventh and the eighth, by name and hash, as drizzle reads them", () => {
    // Act, Assert
    expect(knownMigrations(DALBO_SQLITE.migrations)).toEqual(VERSION_4);
  });
});

describe("a store's list, read changing nothing in its folder (choice 1; V8)", () => {
  it("reads a store closed cleanly", async () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    storeWithList(file, FOUR);
    const before = snapshot(place.folder);

    // Act, Assert
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: FOUR });
    expect(snapshot(place.folder)).toEqual(before);
  });

  it("reads what's only in the -wal of a store another process holds open", async () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    const held = await holdingStore(file, VERSION_1);

    // Act, Assert
    try {
      const before = snapshot(place.folder);
      expect(Object.keys(before).toSorted()).toEqual([
        "dalbo-db.sqlite",
        "dalbo-db.sqlite-shm",
        "dalbo-db.sqlite-wal",
      ]);
      expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({
        migrations: VERSION_1,
      });
      expect(snapshot(place.folder)).toEqual(before);
    } finally {
      await held.release();
    }
  });
});

describe("a store's list, from a -wal alone, an empty file, or what isn't one", () => {
  it("reads a -wal with no -shm beside it from a copy, making neither", async () => {
    // Arrange
    const place = scratchFolder();
    const live = scratchFolder();
    const held = await holdingStore(sqliteIn(live.folder), VERSION_1);
    copyFileSync(sqliteIn(live.folder), sqliteIn(place.folder));
    copyFileSync(`${sqliteIn(live.folder)}-wal`, `${sqliteIn(place.folder)}-wal`);
    await held.release();
    const file = sqliteIn(place.folder);
    const before = snapshot(place.folder);

    // Act, Assert
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: VERSION_1 });
    expect(snapshot(place.folder)).toEqual(before);
  });

  it("reads an empty file as a list of none: its making was stopped", async () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    writeFileSync(file, "");

    // Act, Assert
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: [] });
    expect(
      Object.entries(snapshot(place.folder)).map(([name, at]) => [name, at.split(" ")[0]]),
    ).toEqual([["dalbo-db.sqlite", "0"]]);
  });
});

describe("a store's list, from what isn't one", () => {
  it("refuses at once, in SQLite's words, what isn't a database or isn't a file (F2)", async () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    writeFileSync(file, "not a database, but long enough to have a header's worth of bytes in it.");

    // Act, Assert
    expect(await readMigrations(file, waitOf(1000), NODE_TIMING)).toEqual({
      unreadable: "file is not a database",
      problem: { is: "sqlite", number: 26 },
    });

    // Arrange
    rmSync(file);
    mkdirSync(file);
    const started = Date.now();

    // Act, Assert
    expect(await readMigrations(file, waitOf(1000), NODE_TIMING)).toHaveProperty("unreadable");
    expect(Date.now() - started).toBeLessThan(500);
  });
});

describe("a store's list, read beside a busy store (choice 1)", () => {
  it("leaves this process able to write the file, another holding it open", async () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    const holding = await holdingStore(file, VERSION_1);

    // Act, Assert
    try {
      expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({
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
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    const churning = await churningStore(file, VERSION_1);

    // Act, Assert
    try {
      const until = Date.now() + 1000;
      const reads = [];
      while (Date.now() < until) reads.push(await readMigrations(file, TEN_SECONDS, NODE_TIMING));
      expect(reads.length).toBeGreaterThan(10);
      expect(reads).toStrictEqual(reads.map(() => ({ migrations: VERSION_1 })));
    } finally {
      await churning.release();
    }
  });
});

describe("a copy's read (choice 1)", () => {
  it("is the files moved when one is gone by the time it's copied", () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    storeWithList(file, FOUR);

    // Act, Assert
    expect(listOfCopy(file)).toBeNull();
  });

  it("is SQLite's error when the copy isn't a database", () => {
    // Arrange
    const place = scratchFolder();
    const file = sqliteIn(place.folder);
    writeFileSync(file, "x".repeat(200));
    writeFileSync(`${file}-wal`, "y".repeat(200));

    // Act, Assert
    expect(() => listOfCopy(file)).toThrow("file is not a database");
  });
});

describe("a store's file that can't be written, on disk", () => {
  it("isn't taken for one that's no database when its list is read", async () => {
    // Arrange
    const file = sqliteIn(scratchFolder().folder);
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    chmodSync(file, 0o444);

    // Act, Assert
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).rejects.toThrow(StoreUnwritable);

    // Arrange
    chmodSync(file, 0o644);

    // Act, Assert
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toHaveProperty("migrations");
  });
});
