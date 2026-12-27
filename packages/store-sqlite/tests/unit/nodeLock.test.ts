import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { STORE_FILES, storeFolderSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { nodeLock, nodePagesLock } from "#src/nodeLock.ts";

/** The store folder's lock, one try at a time; the wait for it is `holdLock`'s, tested where that is. */

const folderOf = (raw: z.input<typeof storeFolderSchema>) => storeFolderSchema.parse(raw);

describe("the store folder's lock, on Node", () => {
  it("is had by one at a time, and had again once let go", async () => {
    const folder = folderOf(tempFolder("dalbo-lock-"));
    const letGo = await nodeLock.tryTake(folder);
    expect(await nodeLock.tryTake(folder)).toBeNull();
    await letGo?.();
    const again = await nodeLock.tryTake(folder);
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

  it("leaves an empty file, and nothing beside it", async () => {
    const folder = tempFolder("dalbo-lock-");
    const letGo = await nodeLock.tryTake(folderOf(folder));
    await letGo?.();
    expect(readdirSync(folder)).toEqual([STORE_FILES.lock]);
    expect(statSync(join(folder, STORE_FILES.lock)).size).toBe(0);
  });

  it("says what went wrong when it isn't another's hold: no folder, or a file that isn't a lock", () => {
    const missing = folderOf(join(tempFolder("dalbo-lock-"), "not-there"));
    expect(() => nodeLock.tryTake(missing)).toThrow("unable to open database file");
    const folder = tempFolder("dalbo-lock-");
    writeFileSync(
      join(folder, STORE_FILES.lock),
      "not SQLite's, and long enough to be read as a header",
    );
    expect(() => nodeLock.tryTake(folderOf(folder))).toThrow("file is not a database");
  });
});
