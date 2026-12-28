import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { StoreFolder } from "dalbo-facts";
import { NODE_TIMING, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { storeWithList, VERSION_3, VERSION_4 } from "#shared-test/index.ts";
import { DALBO_SQLITE, openSqliteStore, type SqliteFile } from "dalbo-store-sqlite";
import { emptyPlace, madeFile } from "#tests/helpers/madeFile.ts";

/** SQLite's own list, held to this dalbo's as its file is opened, at each read and at each write (slice-062, Design 2). */

const opened = (file: SqliteFile) =>
  openSqliteStore(DALBO_SQLITE, file, null, waitOf(200), NODE_TIMING);

/** Every file in a folder, and what's in each. */
const bytesIn = (folder: StoreFolder) =>
  readdirSync(folder).map((name) => [name, readFileSync(`${folder}/${name}`, "base64")]);

/** One that this dalbo doesn't have. */
const NEWER: Migration = migrationSchema.parse({
  name: "20270101000000_facts",
  hash: "b".repeat(64),
});

describe("a file whose list isn't this dalbo's, opened", () => {
  it("is refused as older, naming what it lacks, and is left as it was", () => {
    // Arrange
    const { folder, file } = emptyPlace();
    storeWithList(file, VERSION_3);
    const before = bytesIn(folder);

    // Act, Assert
    expect(() => opened(file)).toThrow(
      expect.objectContaining({ differs: { is: "older", missing: [VERSION_4.at(-1)?.name] } }),
    );
    expect(bytesIn(folder)).toStrictEqual(before);
  });
  it("is refused as missing where it's empty, and stays empty", () => {
    // Arrange
    const { folder, file } = emptyPlace();
    writeFileSync(file, "");

    // Act, Assert
    expect(() => opened(file)).toThrow(
      expect.objectContaining({ differs: { is: "missing", found: "none" } }),
    );
    expect(bytesIn(folder)).toStrictEqual([["dalbo-db.sqlite", ""]]);
  });
  it("is refused as missing where there's no file, and none is made", () => {
    // Arrange
    const { folder, file } = emptyPlace();

    // Act, Assert
    expect(() => opened(file)).toThrow(
      expect.objectContaining({ differs: { is: "missing", found: "no-file" } }),
    );
    expect(readdirSync(folder)).toStrictEqual([]);
  });
});

describe("a file that's somebody else's, or none, opened", () => {
  it("is refused, and somebody else's database is byte for byte as it was", () => {
    // Arrange
    const { folder, file } = emptyPlace();
    const theirs = new DatabaseSync(file);
    theirs.exec("CREATE TABLE theirs (x)");
    theirs.close();
    const before = bytesIn(folder);

    // Act, Assert
    expect(() => opened(file)).toThrow(
      expect.objectContaining({ differs: { is: "missing", found: "none" } }),
    );
    expect(bytesIn(folder)).toStrictEqual(before);
  });
  it("is refused as unreadable where SQLite can't open it, or finds no database in it", () => {
    // Arrange
    const [folder, text] = [emptyPlace().file, emptyPlace().file];
    mkdirSync(folder);
    writeFileSync(text, "x".repeat(200));

    // Act, Assert
    expect(() => opened(folder)).toThrow(/^the store can't be read: /u);
    expect(() => opened(text)).toThrow("the store can't be read: file is not a database");
  });
});

describe("a file brought up by a newer dalbo while this one has it open", () => {
  it("refuses the next read and the next write, and keeps nothing", async () => {
    // Arrange
    const file = madeFile();
    await using store = opened(file);
    using other = new DatabaseSync(file);
    other
      .prepare("INSERT INTO __drizzle_migrations (name, hash) VALUES (?, ?)")
      .run(NEWER.name, NEWER.hash);
    const differs = { is: "diverged", unknown: NEWER.name };

    // Act, Assert
    await expect(store.list("sliceAdded")).rejects.toMatchObject({ differs });
    await expect(store.stillItsList()).rejects.toMatchObject({ differs });
    await expect(store.write([sliceAddedFact()])).rejects.toMatchObject({ differs });
    expect(other.prepare("SELECT count(*) AS n FROM slice_added").get()).toMatchObject({ n: 0 });
  });
});
