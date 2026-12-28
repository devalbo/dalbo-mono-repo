import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { listOfCopy } from "#src/keeping/listIn.ts";
import { fileOfFour } from "#tests/helpers/listed.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

describe("a copy's read (choice 1)", () => {
  it("is the files moved when one is gone by the time it's copied", () => {
    // Arrange
    const { file } = fileOfFour();

    // Act, Assert
    expect(listOfCopy(file)).toBeNull();
  });

  it("is SQLite's error when the copy isn't a database", () => {
    // Arrange
    const file = unmadeFile();
    writeFileSync(file, "x".repeat(200));
    writeFileSync(`${file}-wal`, "y".repeat(200));

    // Act, Assert
    expect(() => listOfCopy(file)).toThrow("file is not a database");
  });
});
