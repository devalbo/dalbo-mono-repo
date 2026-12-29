import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkRunIdSchema } from "#src/sharedRecord.contract.ts";
import { NOW, opened } from "#tests/helpers/recordOnDisk.ts";
import { recordInSqlite } from "#src/node/record.ts";
import { orNamesReset } from "#src/say/broken.ts";
import { HARMED, homeWithRecord, NOT_WRITTEN_OVER, sqlIn } from "#tests/helpers/reset/broken.ts";

/** What a suite says of a record that's broken, and of one that isn't (slice-031h6, Design 9). */

const RESET =
  "; this record is every project's on this computer, so no suite starts for anyone: `pnpm workers:reset` puts it right, once nothing is running";
const {
  "a row that can't be read": row,
  "a table that's gone": table,
  "of a schema format SQLite hasn't": schema,
} = HARMED;
const { "not SQLite's": junk } = NOT_WRITTEN_OVER;

describe("a suite's message names the reset", () => {
  it.each([
    [
      row,
      " has a row in check_runs that can't be read: Too small: expected number to be >0 → at pid",
    ],
    [table, " can't be read: no such table: workers"],
    [schema, " can't be read: unsupported file format"],
    [junk, " isn't whole: file is not a database"],
  ])("where the record is what's broken, and says which file", (harm, why) => {
    // Arrange
    const places = homeWithRecord();
    harm(places);

    // Act
    const running = () => opened(places).record.running();

    // Assert
    expect(running).toThrow(`${places.record}${why}${RESET}`);
  });

  it("in a change, a look at the last one, and a run's suites that ended", () => {
    // Arrange
    const places = homeWithRecord();
    const { record, lastChange, format } = opened(places);
    sqlIn(
      places,
      "drop table workers; drop table suites; drop table changes; drop table record_format",
    );

    // Act
    const asked = [
      () => record.atOnce(() => ({ changes: { ended: [] }, answer: 0 })),
      () => record.endedOf(checkRunIdSchema.parse(randomUUID())),
      lastChange,
      format,
    ];

    // Assert
    for (const each of asked) expect(each).toThrow(RESET);
  });
});

describe("a suite's message names the reset by SQLite's own number", () => {
  it("where SQLite's number says more than that it's torn, as of an index", () => {
    // Arrange
    const torn = Object.assign(new Error("database disk image is malformed"), { errcode: 779 });

    // Act
    const work = () =>
      orNamesReset(homeWithRecord(), () => {
        throw torn;
      });

    // Assert
    expect(work).toThrow(` isn't whole: database disk image is malformed${RESET}`);
  });
});

describe("a suite's message doesn't name it", () => {
  it("where the record needs a newer dalbo", () => {
    // Arrange
    const places = homeWithRecord();
    sqlIn(places, "update record_format set oldestAllowed = 3");

    // Act
    const open = () =>
      recordInSqlite(
        places,
        () => NOW,
        () => 13,
      );

    // Assert
    expect(open).toThrow(/merge main there$/u);
  });

  it("for a full disk, whose words stay as they were", () => {
    // Arrange
    const full = Object.assign(new Error("database or disk is full"), { errcode: 13 });

    // Act
    const work = () =>
      orNamesReset(homeWithRecord(), () => {
        throw full;
      });

    // Assert
    expect(work).toThrow(full);
  });
});
