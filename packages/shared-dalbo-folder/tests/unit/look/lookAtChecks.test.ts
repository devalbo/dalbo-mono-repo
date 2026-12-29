import { chmodSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { shownWords } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { lookAtChecks, lookUnder } from "#src/look/lookAtChecks.ts";
import { type FolderPath, folderPathSchema } from "#src/node/places.ts";
import { oneOpen, somethingElse } from "#tests/helpers/looking.ts";
import { byHand, change, NOW } from "#tests/helpers/recordOnDisk.ts";
import { suiteSchema } from "#src/sharedRecord.contract.ts";
import { settingsAre, settingsTextSchema } from "#tests/helpers/underHome.ts";

/** The look at a record on disk (slice-046f1, Designs 1, 2 and 6): what it sees, and what it can't. */

const closedTo = (path: FolderPath) => {
  chmodSync(path, 0o000);
  onTestFinished(() => {
    chmodSync(path, 0o700);
  });
};
const whyIn = (looked: ReturnType<typeof lookUnder>) =>
  looked.is === "unreadable" ? looked.why : looked.is;
const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");

describe("what's there", () => {
  it("is each check whose lock is held, with its suites and their workers", () => {
    // Arrange
    const { home, check, hold } = oneOpen();
    for (const { suite } of check.suites) hold(suite.id);

    // Act
    const looked = lookUnder(home);

    // Assert
    expect(looked).toMatchObject({ is: "seen", there: [check], gone: [] });
  });

  it("is never one whose lock's file isn't there: it has gone", () => {
    // Arrange
    const { home, check } = oneOpen();

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ is: "seen", there: [], gone: [check] });
  });

  it("is never one whose lock nobody holds", () => {
    // Arrange
    const { home, check, file } = oneOpen();
    writeFileSync(file, "");

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ is: "seen", there: [], gone: [check] });
  });
});

describe("what goes with what's there", () => {
  it("is the most workers in all, by the owner's settings", () => {
    // Arrange
    const { home, places } = oneOpen();
    settingsAre(
      places,
      settingsTextSchema.parse('{"pool":{"coresPercent":95,"maxCoresAllowed":1}}'),
    );

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ workersInAll: 1 });
  });

  it("is each branch and folder a check was ever of, once, one that has ended too", () => {
    // Arrange
    const { home, places, check } = oneOpen();
    const ids = [...check.suites.map(({ suite }) => suite.id), check.run.id];
    change(places, { ended: ids.map((id) => ({ id, how: FINISHED, exitCode: null })) });

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({
      there: [],
      gone: [],
      everRun: [{ branch: "slice-001-one", folder: "/repo" }],
    });
  });
});

describe("a computer that has run no suite", () => {
  it("has no record, and is left as it was", () => {
    // Arrange
    const home = folderPathSchema.parse(tempFolder("look-"));

    // Act
    const looked = lookUnder(home);

    // Assert
    expect(looked).toStrictEqual({ is: "no-record" });
    expect(readdirSync(home)).toStrictEqual([]);
  });

  it("is looked at under this person's own home", () => {
    // Arrange
    vi.stubEnv("HOME", tempFolder("look-"));
    onTestFinished(() => {
      vi.unstubAllEnvs();
    });

    // Act, Assert
    expect(homedir()).toContain("look-");
    expect(lookAtChecks()).toStrictEqual({ is: "no-record" });
  });
});

describe("a look", () => {
  it("leaves the record's rows, its last change and its folder as they were", () => {
    // Arrange
    const { home, places } = oneOpen();
    const asked = shownWords(
      "select (select max(number) || ' at ' || max(at) from changes) lastChange, r.*, s.*, w.* from check_runs r, suites s, workers w",
    );
    const before = {
      rows: byHand(places, shownWords("select 1"), asked),
      files: readdirSync(places.folder),
    };

    // Act
    lookUnder(home);

    // Assert
    expect(byHand(places, shownWords("select 1"), asked)).toStrictEqual(before.rows);
    expect(readdirSync(places.folder).filter((name) => !/-(?:shm|wal)$/u.test(name))).toStrictEqual(
      before.files.filter((name) => !/-(?:shm|wal)$/u.test(name)),
    );
    expect(before.rows).toHaveLength(2);
    expect(JSON.stringify(before.rows)).toContain(`3 at ${NOW}`);
  });
});

describe("what can't be seen", () => {
  it("is said of a record a newer dalbo has closed to this one", () => {
    // Arrange
    const { home, places } = oneOpen();
    byHand(places, shownWords("update record_format set format = 3, oldestAllowed = 2"));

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
    byHand(places, shownWords("update suites set package = 'Not A Package'"));

    // Act
    const looked = lookUnder(home);

    // Assert
    expect(looked).toMatchObject({ is: "unreadable", file: places.record });
    expect(whyIn(looked)).toMatch(/^has a row in suites that can't be read: /u);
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
