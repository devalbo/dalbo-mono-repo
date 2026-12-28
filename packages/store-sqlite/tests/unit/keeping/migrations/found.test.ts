import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { listOnceIn, storeWithList } from "#shared-test/index.ts";
import { churningStore, holdingStore } from "#tests/helpers/busyStores.ts";
import { fileOfFour, LISTS } from "#tests/helpers/listed.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

/** SQLite's list of migrations as it's found, read the ordinary way (slice-062, Design 2). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const FIVE = { is: "list", migrations: LISTS.five };

describe("a file's list, found", () => {
  it("is the whole of it, from a file that's closed, and the file is as it was", () => {
    // Arrange
    const { file } = fileOfFour();
    const before = readFileSync(file);

    // Act, Assert
    expect(listOnceIn(file)).toStrictEqual({ is: "list", migrations: LISTS.four });
    expect(readFileSync(file)).toStrictEqual(before);
  });
  it("is what's only in the -wal, another process having it open, or having stopped with it left", async () => {
    // Arrange
    const [live, left] = [unmadeFile(), unmadeFile()];
    const holding = await holdingStore(live, LISTS.five);

    // Act
    const beside = listOnceIn(live);
    copyFileSync(live, left);
    copyFileSync(`${live}-wal`, `${left}-wal`);
    await holding.release();

    // Assert
    expect(beside).toStrictEqual(FIVE);
    expect(listOnceIn(left)).toStrictEqual(FIVE);
  });
  it("is none for an empty file, which stays empty, and for a list with nothing in it", () => {
    // Arrange
    const [empty, unlisted] = [unmadeFile(), unmadeFile()];
    writeFileSync(empty, "");
    storeWithList(unlisted, []);

    // Act, Assert
    expect(listOnceIn(empty)).toStrictEqual({ is: "none" });
    expect(readFileSync(empty, "utf8")).toBe("");
    expect(listOnceIn(unlisted)).toStrictEqual({ is: "none" });
  });
});

describe("a file that others use all the while", () => {
  it("has its whole list, each time, beside one that writes, checkpoints, closes and opens without pause", async () => {
    // Arrange
    const file = unmadeFile();
    const churning = await churningStore(file, LISTS.five);
    const found = new Set<ReturnType<typeof JSON.stringify>>();
    const until = Date.now() + 1000;

    // Act
    while (Date.now() < until) {
      found.add(JSON.stringify(listOnceIn(file)));
    }
    await churning.release();

    // Assert
    expect([...found]).toStrictEqual([JSON.stringify(FIVE)]);
  });
});

describe("a file that can't be read", () => {
  it("is said so in SQLite's words, whether it's no database or no file", () => {
    // Arrange
    const [text, folder] = [unmadeFile(), unmadeFile()];
    writeFileSync(text, "x".repeat(200));
    mkdirSync(folder);

    // Act, Assert
    expect(listOnceIn(text)).toStrictEqual({
      is: "unreadable",
      why: "file is not a database",
      problem: { is: "sqlite", number: 26 },
    });
    expect(listOnceIn(folder)).toMatchObject({ is: "unreadable", problem: { is: "sqlite" } });
  });
});
