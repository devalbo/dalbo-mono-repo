import { describe, expect, it } from "vitest";
import { SETTINGS_UNSET } from "#src/decide/workersInAll.ts";
import { suiteStarted } from "#src/open/suiteStarting.ts";
import { another, asking, ME } from "#tests/helpers/asking.ts";
import {
  busyAt,
  leastsOfOthers,
  LONG,
  longOneWaits,
  othersGoAt,
} from "#tests/helpers/inMemory/longOne.ts";
import { machineInMemory, processOn } from "#tests/helpers/inMemory/machine.ts";
import { aHome, change, opened } from "#tests/helpers/recordOnDisk.ts";

/** A suite that asks for fewer the longer it waits (slice-031h4), on a computer of 13 workers with no settings, so 9 are the most for one. */

const aComputer = () => machineInMemory(14, SETTINGS_UNSET);
/** The same, with its record in a real SQLite file. */
type Where = "in memory" | "in SQLite";
const withItsRecord = (where: Where) => {
  const machine = aComputer();
  another(machine, 9, { least: 9 });
  if (where === "in memory") return { machine, own: processOn(machine, ME) };
  const places = aHome();
  for (const { run, suites } of machine.record.running()) {
    for (const row of suites) change(places, { run, ...row, ended: [] });
  }
  const { record, lastChange } = opened(places);
  return { machine, own: { ...processOn(machine, ME), record, lastChange } };
};

describe("a suite on a computer nobody else uses", () => {
  it("has 9 of 13, and its row says it wanted 13", () => {
    // Arrange
    const machine = aComputer();

    // Act
    const { suite, workers } = suiteStarted(processOn(machine, ME), LONG);

    // Assert
    expect(workers).toHaveLength(9);
    expect(suite).toMatchObject({ most: 13, least: 9, had: 9 });
  });
});

describe("a suite whose least is more than one may have", () => {
  it("starts with the most, and isn't refused, where nobody typed it", () => {
    // Arrange
    const machine = machineInMemory(14, { pool: { coresPercent: 95, maxWorkersPerSuite: 3 } });

    // Act
    const { suite, workers } = suiteStarted(processOn(machine, ME), LONG);

    // Assert
    expect(workers).toHaveLength(3);
    expect(suite).toMatchObject({ most: 13, least: 3 });
  });
});

describe("a long suite that could never start", () => {
  it("is said to need its least, which it could have started with, and not what it asks for now", () => {
    // Arrange
    const machine = aComputer();
    another(machine, 13, { watching: 1 });

    // Act
    const starting = () => suiteStarted(processOn(machine, ME), LONG);

    // Assert
    expect(starting).toThrow("dalbo:unit needs 4 workers and could have 0 at the most");
  });
});

describe("a long suite with 4 workers free for as long as it waits", () => {
  it.each<readonly [Where]>([["in memory"], ["in SQLite"]])(
    "says in its row 9, then 7, then 4, which it starts with: %s",
    (where) => {
      // Arrange
      const { machine, own } = withItsRecord(where);
      const others = leastsOfOthers(machine.record);

      // Act
      const waited = longOneWaits(machine, own);

      // Assert
      expect(waited.leasts).toStrictEqual([
        { from: 0, least: 9 },
        { from: 180, least: 7 },
      ]);
      expect(waited).toMatchObject({ had: 4, at: 1097, suite: { most: 13, least: 4 }, others });
    },
  );

  it.each<readonly [Where]>([["in memory"], ["in SQLite"]])(
    "is no change of the record's number as it comes to need fewer: %s",
    (where) => {
      // Arrange
      const { machine, own } = withItsRecord(where);
      const before = own.lastChange().number;

      // Act
      longOneWaits(machine, own);

      // Assert
      expect(own.lastChange().number - before).toBe(3);
    },
  );
});

describe("a long suite that comes to need fewer", () => {
  it("has what it needs written at the next look, where the record was busy", () => {
    // Arrange
    const { machine } = withItsRecord("in memory");

    // Act
    const { leasts } = longOneWaits(machine, busyAt(machine, 180, 181));

    // Assert
    expect(leasts.at(-1)).toStrictEqual({ from: 182, least: 7 });
  });

  it("says each minute how many it needs by then", () => {
    // Arrange
    const { machine } = withItsRecord("in memory");
    othersGoAt(machine, 190);

    // Act
    longOneWaits(machine, {});

    // Assert
    expect(machine.lines().map((line) => line.split(",")[0])).toStrictEqual([
      "waits for 9 workers",
      "waits for 9 workers",
      "waits for 7 workers",
    ]);
  });
});

describe("a number typed that's more than one suite may have", () => {
  it.each([
    {
      settings: SETTINGS_UNSET,
      why: "70% of this computer's 13, as maxWorkersPerSuite isn't set in ~/.dalbo/settings.json",
      most: 9,
    },
    {
      settings: { pool: { coresPercent: 94, maxWorkersPerSuite: 5 } },
      why: "maxWorkersPerSuite in ~/.dalbo/settings.json",
      most: 5,
    },
  ])("is refused as it asks: $why", ({ settings, why, most }) => {
    // Arrange
    const machine = machineInMemory(14, settings);

    // Act
    const starting = () =>
      suiteStarted(processOn(machine, ME), asking({ typed: 1, most: 13, least: 13 }));

    // Assert
    expect(starting).toThrow(
      `dalbo:unit was told to have 13 workers, and one suite may have ${most}: ${why}. To let it, make that file { "pool": { "coresPercent": ${settings.pool.coresPercent}, "maxWorkersPerSuite": 13 } }, and keep in it whatever was passed over`,
    );
    expect(machine.record.running()).toStrictEqual([]);
    expect([...machine.record.suites.values()].map(({ ended }) => ended)).toStrictEqual([
      "refused",
    ]);
  });

  it("is had once the settings are what it said", () => {
    // Arrange
    const typed = asking({ typed: 1, most: 13, least: 13 });
    const machine = machineInMemory(14, { pool: { coresPercent: 95, maxWorkersPerSuite: 13 } });

    // Act
    const { workers } = suiteStarted(processOn(machine, ME), typed);

    // Assert
    expect(workers).toHaveLength(13);
  });
});

describe("the settings to write for a number typed", () => {
  it("are every one there was, and that one", () => {
    // Arrange
    const machine = machineInMemory(14, { pool: { coresPercent: 94, maxCoresAllowed: 13 } });

    // Act
    const starting = () =>
      suiteStarted(processOn(machine, ME), asking({ typed: 1, most: 13, least: 13 }));

    // Assert
    expect(starting).toThrow(
      'make that file { "pool": { "coresPercent": 94, "maxCoresAllowed": 13, "maxWorkersPerSuite": 13 } }',
    );
  });
});
