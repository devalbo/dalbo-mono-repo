import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { STORE_FILES, storeFolderSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { lockFileSchema } from "#src/openableSqlite.ts";
import { nodeLock, nodePagesLock } from "#src/nodeLock.ts";
import { openedLock } from "#src/sqliteFile.ts";

/** The store folder's lock, one try at a time; the wait for it is `holdLock`'s, tested where that is. */

const folderOf = (raw: z.input<typeof storeFolderSchema>) => storeFolderSchema.parse(raw);

describe("the store folder's lock, on Node", () => {
  it("is had by one at a time, and had again once let go", async () => {
    // Arrange
    const folder = folderOf(tempFolder("dalbo-lock-"));
    const letGo = await nodeLock.tryTake(folder);

    // Act, Assert
    await expect(nodeLock.tryTake(folder)).resolves.toBeNull();

    // Arrange
    await letGo?.();

    // Act
    const again = await nodeLock.tryTake(folder);

    // Assert
    expect(again).not.toBeNull();
    await again?.();
  });

  it("isn't the pages' lock, which is had whether or not it is (slice-033c, Design 13a)", async () => {
    // Arrange
    const folder = folderOf(tempFolder("dalbo-lock-"));
    const letGo = await nodeLock.tryTake(folder);

    // Act
    const pages = await nodePagesLock.tryTake(folder);
    const second = await nodePagesLock.tryTake(folder);

    // Assert
    expect(pages).not.toBeNull();
    expect(second).toBeNull();
    await pages?.();
    await letGo?.();
  });
});

describe("the store folder's lock, its file on Node", () => {
  it("leaves an empty file, and nothing beside it", async () => {
    // Arrange
    const folder = tempFolder("dalbo-lock-");
    const letGo = await nodeLock.tryTake(folderOf(folder));

    // Act
    await letGo?.();

    // Assert
    expect(readdirSync(folder)).toStrictEqual([STORE_FILES.lock]);
    expect(statSync(join(folder, STORE_FILES.lock)).size).toBe(0);
  });

  it("says what went wrong when it isn't another's hold: no folder, or a file that isn't a lock", () => {
    // Arrange
    const missing = folderOf(join(tempFolder("dalbo-lock-"), "not-there"));

    // Act, Assert
    expect(() => nodeLock.tryTake(missing)).toThrow("unable to open database file");

    // Arrange
    const folder = tempFolder("dalbo-lock-");
    writeFileSync(
      join(folder, STORE_FILES.lock),
      "not SQLite's, and long enough to be read as a header",
    );

    // Act, Assert
    expect(() => nodeLock.tryTake(folderOf(folder))).toThrow("file is not a database");
  });
});

describe("the folder's lock file", () => {
  it("is opened to lock, never waiting inside SQLite for one that holds it", () => {
    // Arrange
    const at = lockFileSchema.parse(join(tempFolder("dalbo-lock-"), STORE_FILES.lock));
    const first = openedLock(at);
    const second = openedLock(at);
    first.exec("BEGIN EXCLUSIVE");
    const from = performance.now();

    // Act, Assert
    expect(() => {
      second.exec("BEGIN EXCLUSIVE");
    }).toThrow("database is locked");
    // Node's own wait, given none, would be SQLite's five seconds here
    expect(performance.now() - from).toBeLessThan(2000);
    first.close();
    second.close();
  });
});
