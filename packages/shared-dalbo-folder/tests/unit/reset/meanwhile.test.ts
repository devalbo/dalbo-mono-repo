import { mkdirSync, rmdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { recordInSqlite } from "#src/node/record.ts";
import { change, NOW, RUN } from "#tests/helpers/recordOnDisk.ts";
import { newId } from "#tests/helpers/lifeFolder.ts";
import { homeWithRecord, NOT_WRITTEN_OVER, sqlIn } from "#tests/helpers/reset/broken.ts";
import { heldBy, runningHere } from "#tests/helpers/reset/others.ts";
import { atAsking, bytesIn, leftIn, reset } from "#tests/helpers/reset/resetting.ts";

/** What stops a reset besides who was running as it began: the record as it was, each time but the last (slice-031h6, Designs 2 to 4). */

const UNNAMED = { who: null, what: null, pid: process.pid, quietForSeconds: 0, stuck: false };
const { "not SQLite's": junk } = NOT_WRITTEN_OVER;

describe("a record that needs a newer dalbo", () => {
  const closed = "update record_format set format = 3, oldestAllowed = 3";
  it("is refused, and as it was", async () => {
    // Arrange
    const places = homeWithRecord();
    sqlIn(places, closed);
    const before = bytesIn(places.folder);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toStrictEqual({ is: "needs-newer", format: 3 });
    expect(bytesIn(places.folder)).toStrictEqual(before);
  });

  it("is refused where it's closed only once the reset has begun", async () => {
    // Arrange
    const places = homeWithRecord();
    const now = atAsking(3, () => {
      sqlIn(places, closed);
    });

    // Act
    const ended = await reset(places, { now });

    // Assert
    expect(ended).toStrictEqual({ is: "needs-newer", format: 3 });
    expect(leftIn(places)).toStrictEqual([]);
  });
});

/** The clock is asked first for who's running, then for the copy's name, the new record, and who's running once more. */
describe("one that starts while a reset goes on", () => {
  it.each([
    ["the record reads well", () => {}],
    ["it can't be written over as it is", junk],
  ])("is seen by the second look, and nothing is changed: %s", async (_name, harm) => {
    // Arrange
    const places = homeWithRecord();
    harm(places);
    const before = bytesIn(places.folder);
    const now = atAsking(4, () => {
      runningHere(places, newId());
    });

    // Act
    const ended = await reset(places, { now });

    // Assert
    expect(ended).toStrictEqual({ is: "refused", running: [UNNAMED] });
    expect(bytesIn(places.folder)).toStrictEqual(before);
    expect(leftIn(places)).toStrictEqual([]);
  });

  it("once the file has been cut is told that it's empty and where its copy is, and it's put right when it's run again", async () => {
    // Arrange
    const places = homeWithRecord();
    junk(places);
    const before = bytesIn(places.folder);
    const now = atAsking(5, () => {
      runningHere(places, newId());
    });

    // Act
    const ended = await reset(places, { now });

    // Assert
    expect(ended).toStrictEqual({ is: "record-busy", aside: "put-aside/2026-12-24T15-00-00Z" });
    expect(leftIn(places)).toStrictEqual(["2026-12-24T15-00-00Z"]);
    expect(Object.values(before)).toStrictEqual(["A".repeat(9000)]);
  });
});

describe("a copy cut short", () => {
  it("never has a copy's name, and the record is as it was", async () => {
    // Arrange
    const places = homeWithRecord();
    const before = bytesIn(places.folder);
    const beside = `${places.record}-wal`;
    // Asked for the copy's name: what it copies second can't be read by then.
    const now = atAsking(2, () => {
      mkdirSync(beside);
    });

    // Act
    const ended = reset(places, { now });

    // Assert
    await expect(ended).rejects.toThrow("-wal");
    rmdirSync(beside);
    expect(leftIn(places)).toStrictEqual(["2026-12-24T15-00-00Z-partial"]);
    expect(bytesIn(places.folder)).toStrictEqual(before);
  });
});

describe("a record that another has", () => {
  it("is busy, once it has waited as long as it may, and nothing is changed then or after", async () => {
    // Arrange
    const places = homeWithRecord();
    const suites = recordInSqlite(
      places,
      () => NOW,
      () => 13,
    );
    change(places, { run: RUN, ended: [] });
    const letGo = heldBy(places);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toStrictEqual({ is: "record-busy", aside: null });
    expect(leftIn(places)).toStrictEqual([]);

    // Act
    letGo();
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });

    // Assert
    expect(suites.record.running()).toHaveLength(1);
  });
});
