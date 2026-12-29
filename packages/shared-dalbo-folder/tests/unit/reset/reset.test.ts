import { describe, expect, it } from "vitest";
import { keptAsideSchema } from "#src/reset/reset.contract.ts";
import { homeWithOne } from "#tests/helpers/recordOnDisk.ts";
import {
  HARMED,
  homeWithRecord,
  indexTorn,
  junkWithWal,
  NOT_WRITTEN_OVER,
  sqlIn,
  tablesIn,
  wellIn,
} from "#tests/helpers/reset/broken.ts";
import { bytesIn, inAside, leftIn, reset } from "#tests/helpers/reset/resetting.ts";

/** The record put right, whatever was wrong with it, and its old one kept (slice-031h6, Designs 1, 2 and 5). */

const ASIDE = keptAsideSchema.parse("put-aside/2026-12-24T15-00-00Z");
const RIGHT = { is: "put-right", aside: ASIDE, format: 1, usualTimes: "not-known-here" };
const WELL = { integrity_check: "ok", changes: 1 };

describe("a record that's broken", () => {
  it.each([...Object.entries(HARMED), ...Object.entries(NOT_WRITTEN_OVER)])(
    "is put right, and kept to the byte: %s",
    async (_name, harm) => {
      // Arrange
      const places = homeWithRecord();
      harm(places);
      const before = bytesIn(places.folder);

      // Act
      const ended = await reset(places);

      // Assert
      expect(ended).toMatchObject(RIGHT);
      expect(ended).toHaveProperty("was.said");
      expect(inAside(places, ASIDE)).toStrictEqual(before);
      expect(wellIn(places)).toStrictEqual(WELL);
      expect(leftIn(places)).toStrictEqual(["2026-12-24T15-00-00Z"]);
    },
  );
});

describe("what SQLite had beside it", () => {
  it("is in the copy, and nothing of it is in the new record", async () => {
    // Arrange
    const places = homeWithRecord();
    junkWithWal(places);
    const before = bytesIn(places.folder);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toMatchObject(RIGHT);
    expect(inAside(places, ASIDE)).toStrictEqual(before);
    expect(tablesIn(places)).not.toContainEqual({ name: "from_before" });
    expect(wellIn(places)).toStrictEqual(WELL);
  });
});

describe("what was wrong", () => {
  const { "a row that can't be read": row, "a table that's gone": table, "no file": none } = HARMED;
  const { "not SQLite's": junk } = NOT_WRITTEN_OVER;
  it.each([
    [
      row,
      "not-readable",
      "shared.sqlite has a row in check_runs that can't be read: Too small: expected number to be >0 → at pid",
    ],
    [table, "not-readable", "shared.sqlite can't be read: no such table: workers"],
    [none, "not-readable", "shared.sqlite isn't there"],
    [junk, "not-sqlite", "file is not a database"],
  ])("is said, on one line and by the record's name", async (harm, is, said) => {
    // Arrange
    const places = homeWithRecord();
    harm(places);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("was", { is, said });
  });

  it("is found by SQLite's own check, where each row reads well", async () => {
    // Arrange
    const places = homeWithRecord();
    indexTorn(places);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("was", {
      is: "not-sqlite",
      said: "*** in database main *** Fragmentation of 3996 bytes reported as 0 on page 5",
    });
  });
});

describe("a record that reads well", () => {
  it("is put right too, says so, and its history is in the copy", async () => {
    // Arrange
    const places = homeWithOne();

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toStrictEqual({ ...RIGHT, was: { is: "nothing-found" } });
    expect(wellIn(places)).toStrictEqual(WELL);
  });

  it("of a newer format that allows this one is made at this one's", async () => {
    // Arrange
    const places = homeWithRecord();
    sqlIn(places, "update record_format set format = 2");

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toStrictEqual({ ...RIGHT, was: { is: "nothing-found" } });
  });
});
