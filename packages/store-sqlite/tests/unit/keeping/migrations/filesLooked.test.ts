import { knownMigrations, migrationsFolderSchema, sqliteFileSchema } from "dalbo-store-sqlite";
import { mkdirSync, readdirSync, renameSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { listOfCopy } from "#src/keeping/listIn.ts";
import { stamp, unmoved } from "#src/keeping/stamped.ts";
import { fileOfFour } from "#tests/helpers/listed.ts";

/** The files a look goes by, and what it leaves (slice-062a; most are cl-vk7's cases). */

describe("what's left after a look", () => {
  it("is no copy, read or not", () => {
    // Arrange
    const { file } = fileOfFour();
    const temp = tempFolder("dalbo-temp-");
    vi.stubEnv("TMPDIR", temp);

    // Act
    const none = listOfCopy(file);
    writeFileSync(`${file}-wal`, "");
    const list = listOfCopy(file);
    vi.unstubAllEnvs();

    // Assert
    expect(none).toBeNull();
    expect(list).toHaveLength(4);
    expect(readdirSync(temp)).toStrictEqual([]);
  });
});

describe("a file's stamp", () => {
  it("is another once it's written again, its size as it was", () => {
    // Arrange
    const file = filePathSchema.parse(join(tempFolder("dalbo-stamp-"), "a"));
    writeFileSync(file, "one");
    const before = stamp(file);

    // Act
    utimesSync(file, 1, 1);

    // Assert
    expect(stamp(file)).not.toBe(before);
  });
});

describe("a file's stamp, its time as it was", () => {
  it("is another once the file has more in it, or is another file", () => {
    // Arrange
    const folder = tempFolder("dalbo-stamp-");
    const file = filePathSchema.parse(join(folder, "a"));
    const other = filePathSchema.parse(join(folder, "b"));
    const written = (path: Parameters<typeof stamp>[0], text: "one" | "more") => {
      writeFileSync(path, text);
      utimesSync(path, 1, 1);
      return stamp(file);
    };

    // Act
    const before = written(file, "one");
    const longer = written(file, "more");
    const again = written(file, "one");
    written(other, "one");
    renameSync(other, file);

    // Assert
    expect(again).toBe(before);
    expect(longer).not.toBe(before);
    expect(stamp(file)).not.toBe(before);
  });
});

describe("files that move while they're read", () => {
  it("give nothing, whichever it is that moved", () => {
    // Arrange
    const folder = tempFolder("dalbo-moved-");
    const file = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
    const wal = filePathSchema.parse(`${file}-wal`);
    writeFileSync(file, "one");

    // Act
    const still = unmoved(file, () => "read");
    const moved = [file, wal].map((each) =>
      unmoved(file, () => {
        writeFileSync(each, "another");
        return "read";
      }),
    );

    // Assert
    expect(still).toBe("read");
    expect(moved).toStrictEqual([null, null]);
  });
});

describe("this dalbo's migrations", () => {
  it("are the folders alone, whatever file is beside them", () => {
    // Arrange
    const folder = tempFolder("dalbo-migrations-");
    mkdirSync(join(folder, "20261206171733_facts"));
    writeFileSync(join(folder, "20261206171733_facts", "migration.sql"), "");
    writeFileSync(join(folder, "README.md"), "");

    // Act
    const known = knownMigrations(migrationsFolderSchema.parse(folder));

    // Assert
    expect(known.map(({ name }) => name)).toStrictEqual(["20261206171733_facts"]);
  });
});
