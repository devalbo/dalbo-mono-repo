import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { sharedViewSchema } from "#src/sharedRecord.contract.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
import { aHome, homeWithOne } from "#tests/helpers/recordOnDisk.ts";
import { homeWithRecord } from "#tests/helpers/reset/broken.ts";
import { reset } from "#tests/helpers/reset/resetting.ts";

/** What there is after a reset, and among the copies (slice-031h6, Designs 5 and 7). */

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
    const second = await reset(places);
    const third = await reset(places);

    // Assert
    expect([second, third]).toMatchObject([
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
