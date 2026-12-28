import { chmodSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { folderOf, opened, whileReadOnly, write } from "./given.ts";
import { StoreUnwritableError } from "dalbo-store-interface";
import { madeFile } from "#tests/helpers/madeFile.ts";
import { migrationsUrlSchema } from "#src/openableSqlite.ts";
import { pathToFileURL } from "node:url";
import { snapshot } from "dalbo-facts/shared-test";
import { sqliteFileSchema } from "#src/sqliteStore.ts";

/** A SQLite file on a disk dalbo can't write it on, found before SQLite opens it (slice-031a, item 54). */

describe("a store's file that can't be written, on disk", () => {
  it.each([true, false])("isn't opened, readOnly %s, and nothing is left beside it", (readOnly) => {
    // Arrange
    const file = madeFile();
    chmodSync(file, 0o444);
    const before = snapshot(folderOf(file));
    const url = migrationsUrlSchema.parse(pathToFileURL(file));

    // Act, Assert
    for (const each of [file, url]) {
      expect(() => opened(each, readOnly)).toThrow(StoreUnwritableError);
    }
    expect(snapshot(folderOf(file))).toEqual(before);
  });

  it("isn't opened with a -shm left beside it, no -wal, and its folder read-only (cl-vk7's review, 2)", () => {
    // Arrange
    const file = madeFile();
    writeFileSync(`${file}-shm`, "");

    // Act, Assert
    whileReadOnly(folderOf(file), () => {
      expect(() => {
        write(file);
      }).toThrow(`${folderOf(file)} can't be written`);
    });
  });

  it("leaves what else is wrong with a path for SQLite to say", () => {
    // Arrange
    const inside = sqliteFileSchema.parse(`${madeFile()}/dalbo-db.sqlite`);

    // Act, Assert
    expect(() => opened(inside, false)).toThrow("unable to open database file");
  });
});
