import { readdirSync, writeFileSync } from "node:fs";
import { availableParallelism, homedir } from "node:os";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { lookAtChecks, lookUnder } from "#src/look/lookAtChecks.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { oneOpen } from "#tests/helpers/looking.ts";
import { change } from "#tests/helpers/recordOnDisk.ts";
import { suiteSchema } from "#src/sharedRecord.contract.ts";
import {
  settingsAre,
  settingsTextSchema,
  settingsWithOneUnknown,
} from "#tests/helpers/underHome.ts";

/** The look at a record on disk (slice-046f1, Designs 1, 2 and 6): what it sees. */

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

  it("passes over a setting it doesn't know", () => {
    // Arrange
    const { home } = oneOpen();
    settingsWithOneUnknown(home);

    // Act, Assert
    expect(lookUnder(home)).toMatchObject({ workersInAll: availableParallelism() });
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
