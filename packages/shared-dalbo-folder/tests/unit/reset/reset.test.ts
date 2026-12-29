import { mkdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { keptAsideSchema } from "#src/reset/reset.contract.ts";
import { sharedViewSchema } from "#src/sharedRecord.contract.ts";
import { dirname } from "node:path";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
import { aHome, homeWithOne } from "#tests/helpers/recordOnDisk.ts";
import {
  HARMED,
  homeWithRecord,
  indexTorn,
  NOT_WRITTEN_OVER,
  sqlIn,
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

describe("after a reset", () => {
  it("the view shows the new record's change, and no old run", async () => {
    // Arrange
    const places = homeWithOne();

    // Act
    await reset(places);

    // Assert
    expect(sharedViewSchema.parse(JSON.parse(readFileSync(places.view, "utf8")))).toMatchObject({
      recordChange: { number: 1 },
      runs: [],
      suites: [],
      workers: [],
    });
  });

  it("one more in the same second has a copy of its own", async () => {
    // Arrange
    const places = homeWithRecord();
    await reset(places);

    // Act
    const again = [await reset(places), await reset(places)];

    // Assert
    expect(again).toMatchObject([
      { aside: "put-aside/2026-12-24T15-00-00-Z" },
      { aside: "put-aside/2026-12-24T15-00-00--Z" },
    ]);
  });
});

describe("the machine's folder", () => {
  it("where there was no folder at all, a record is there for a suite to start in", async () => {
    // Arrange
    const places = aHome();

    // Act
    await reset(places);

    // Assert
    const home = folderPathSchema.parse(dirname(dirname(places.folder)));
    expect(needsOnNode({ home, checked: CHECKED }).record.running()).toStrictEqual([]);
  });

  it("a folder of another's name among the copies is no matter to it", async () => {
    // Arrange
    const places = homeWithRecord();
    mkdirSync(`${places.putAside}/2026-12-24T14-00-00Z-partial`, { recursive: true });

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("is", "put-right");
  });
});
