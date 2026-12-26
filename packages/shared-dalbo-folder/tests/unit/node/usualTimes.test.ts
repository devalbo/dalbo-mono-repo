import { mkdirSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { usualTimeSchema } from "#src/heaviest.contract.ts";
import { FORMAT_1 } from "#src/node/formats/format1.ts";
import type { Places } from "#src/node/places.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import {
  aHome,
  byHand,
  change,
  homeWithOne,
  NOTHING,
  NOW,
  opened,
} from "#tests/helpers/recordOnDisk.ts";

/** Each suite's usual time in a real SQLite file (slice-031h1, Design 6): cl-rp1's cases 10, 11, 13 and 15, and a record older than it. */

const UNIT = usualTimeSchema.parse({
  workspace: "dalbo-mono-repo",
  package: "dalbo",
  tests: "unit",
  seconds: 90,
  at: NOW,
});
const SCENARIOS = usualTimeSchema.parse({ ...UNIT, tests: "scenarios", seconds: 2306 });
const BFGS = usualTimeSchema.parse({ ...UNIT, workspace: "bfg-mono-repo", seconds: 7 });
const kept = (places: Places, usualTime = UNIT) => change(places, { usualTime, ended: [] });

/** A record as a dalbo of format 1 made it, which knew nothing of a later one. */
const madeByFormat1 = () => {
  const places = aHome();
  mkdirSync(places.folder, { recursive: true });
  const connection = openedToChange(places.record);
  connection.exec(shownWords("pragma journal_mode = wal"));
  connection.exec(FORMAT_1);
  connection.run(shownWords("insert into changes values (1, ?, 'made', null, null, 0, 1)"), [NOW]);
  connection.close();
  return places;
};

describe("a suite's usual time", () => {
  it("is none till one is kept, and then what any of them kept", () => {
    // Arrange
    const places = aHome();
    const [one, another] = [opened(places), opened(places)];
    const before = another.record.usualTime(UNIT);

    // Act
    one.record.atOnce(() => ({ changes: { usualTime: UNIT, ended: [] }, answer: 0 }));

    // Assert
    expect([before, another.record.usualTime(UNIT)]).toEqual([null, UNIT]);
  });

  it("is a row each workspace, package and kind of test, the last kept", () => {
    // Arrange
    const places = aHome();
    for (const each of [UNIT, SCENARIOS, BFGS]) kept(places, each);

    // Act
    kept(places, { ...UNIT, seconds: 95 });

    // Assert
    const { record } = opened(places);
    expect([UNIT, SCENARIOS, BFGS].map((each) => record.usualTime(each)?.seconds)).toEqual([
      95, 2306, 7,
    ]);
    expect(byHand(places, NOTHING, shownWords("select count(*) many from usual_times"))).toEqual([
      { many: 3 },
    ]);
  });

  it("that can't be read is said, with its file and table", () => {
    // Arrange
    const places = aHome();
    kept(places);
    byHand(places, shownWords("update usual_times set seconds = -1"));

    // Act
    const reading = () => opened(places).record.usualTime(UNIT);

    // Assert
    expect(reading).toThrow(`${places.record} has a row in usual_times that can't be read`);
  });
});

describe("a record that a dalbo of format 1 made", () => {
  it("is read as it is, and has no usual time", () => {
    // Arrange
    const places = madeByFormat1();

    // Act
    const { format, record } = opened(places);

    // Assert
    expect(record.usualTime(UNIT)).toBeNull();
    expect(format()).toEqual({ format: 1, oldestAllowed: 1 });
  });

  it("has them from the first change here, once, and is open to the older one still", () => {
    // Arrange
    const places = madeByFormat1();

    // Act
    for (const each of [UNIT, SCENARIOS]) kept(places, each);

    // Assert
    const { format, record } = opened(places);
    expect(record.usualTime(UNIT)).toEqual(UNIT);
    expect(format()).toEqual({ format: 2, oldestAllowed: 1 });
  });

  it("is left as it was by a first change that comes to nothing", () => {
    // Arrange
    const places = madeByFormat1();
    const failing = () =>
      opened(places).record.atOnce(() => {
        throw new Error("no");
      });

    // Act
    const why = expect(failing);

    // Assert
    why.toThrow("no");
    expect(opened(places).format()).toEqual({ format: 1, oldestAllowed: 1 });
  });
});

describe("15: a dalbo of format 1, beside this one", () => {
  it("leaves the usual times as they were, by whatever it writes in its own tables", () => {
    // Arrange
    const places = homeWithOne();
    kept(places);

    // Act
    byHand(
      places,
      shownWords(`update suites set endedAt = '${NOW}', ended = 'finished'; delete from workers`),
    );

    // Assert
    const { record } = opened(places);
    expect(record.usualTime(UNIT)).toEqual(UNIT);
    expect(record.running()).toMatchObject([{ suites: [] }]);
  });
});
