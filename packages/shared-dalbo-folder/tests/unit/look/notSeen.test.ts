import { chmodSync, writeFileSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { describe, expect, it, onTestFinished } from "vitest";
import { lookUnder } from "#src/look/lookAtChecks.ts";
import type { FolderPath } from "#src/node/places.ts";
import { oneOpen, somethingElse } from "#tests/helpers/looking.ts";
import { byHand, NOW, NOTHING } from "#tests/helpers/recordOnDisk.ts";
import { settingsAre, settingsTextSchema } from "#tests/helpers/underHome.ts";

/** What a look can't see (slice-046f1, Design 6): said by its file and why, and never taken for nothing running. */

const closedTo = (path: FolderPath) => {
  chmodSync(path, 0o000);
  onTestFinished(() => {
    chmodSync(path, 0o700);
  });
};
const whyIn = (looked: ReturnType<typeof lookUnder>) =>
  looked.is === "unreadable" ? looked.why : looked.is;

describe("what can't be seen", () => {
  it("is said of a record a newer dalbo has closed to this one", () => {
    // Arrange
    const { home, places } = oneOpen();
    byHand(places, shownWords("update record_format set format = 3, oldestAllowed = 2"), NOTHING);

    // Act, Assert
    expect(lookUnder(home)).toStrictEqual({
      is: "needs-newer",
      file: places.record,
      needs: 2,
      knows: 1,
    });
  });

  it("is said of a row, by the record and its table, the file named once", () => {
    // Arrange
    const { home, places } = oneOpen();
    byHand(places, shownWords("update suites set package = 'Not A Package'"), NOTHING);

    // Act
    const looked = lookUnder(home);

    // Assert
    expect(looked).toMatchObject({ is: "unreadable", file: places.record });
    expect(whyIn(looked)).toMatch(/^has a row in suites that can't be read: /u);
  });

  it("is said of a check long ended, whose folder can't be read", () => {
    // Arrange
    const { home, places } = oneOpen();
    byHand(places, shownWords(`update check_runs set folder = '', endedAt = '${NOW}'`), NOTHING);

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ is: "unreadable", file: places.record });
  });
});

describe("a file that isn't what it should be", () => {
  it("is said of a record that may not be opened", () => {
    // Arrange
    const { home, places } = oneOpen();
    closedTo(places.record);

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ is: "unreadable", file: places.record });
  });

  it("is said of a record that isn't one", () => {
    // Arrange
    const { home, places } = oneOpen();
    somethingElse(places.record);

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ is: "unreadable", file: places.record });
  });

  it("is said of the settings, by their own file", () => {
    // Arrange
    const { home, places } = oneOpen();
    settingsAre(places, settingsTextSchema.parse("{"));

    // Act
    const looked = lookUnder(home);

    // Assert
    expect(looked).toMatchObject({ is: "unreadable", file: places.settings });
    expect(whyIn(looked)).toMatch(/^can't be used: /u);
  });
});

describe("a lock that can't be seen", () => {
  it("is said where its file isn't a lock's", () => {
    // Arrange
    const { home, file } = oneOpen();
    somethingElse(file);

    // Act, Assert
    expect(lookUnder(home)).toStrictEqual({
      is: "unreadable",
      file,
      why: "file is not a database",
    });
  });

  it("is said where its file may not be opened", () => {
    // Arrange
    const { home, file } = oneOpen();
    writeFileSync(file, "");
    closedTo(file);

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ is: "unreadable", file });
  });

  it("is said where the folder may not be looked in", () => {
    // Arrange
    const { home, places } = oneOpen();
    closedTo(places.folder);

    // Act
    const looked = lookUnder(home);

    // Assert
    expect(looked).toMatchObject({ is: "unreadable", file: places.record });
    expect(whyIn(looked)).toMatch(/EACCES/u);
  });
});
