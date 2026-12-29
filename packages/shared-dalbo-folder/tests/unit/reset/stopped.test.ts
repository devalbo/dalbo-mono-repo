import { symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { recordInSqlite } from "#src/node/record.ts";
import { viewInFile } from "#src/node/view.ts";
import { change, homeWithOne, NOW, ONE, opened, RUN } from "#tests/helpers/recordOnDisk.ts";
import { newId } from "#tests/helpers/lifeFolder.ts";
import { HARMED, homeWithRecord, NOT_WRITTEN_OVER, sqlIn } from "#tests/helpers/reset/broken.ts";
import {
  atAsking,
  bytesIn,
  cantBeLookedAt,
  heldBy,
  leftIn,
  reset,
  runningHere,
} from "#tests/helpers/reset/resetting.ts";
import { runOf } from "#shared-test/rows.ts";

/** What a reset stops for, with the record as it was (slice-031h6, Designs 2 to 4). */

const SUITE_ID = ONE.suites.map(({ suite }) => suite.id);
const UNNAMED = { who: null, what: null, pid: process.pid, quietForSeconds: 0, stuck: false };
/** No process has it: past the most this system gives. */
const NOBODYS_PID = 99_999_999;
const { "not SQLite's": junk } = NOT_WRITTEN_OVER;

describe("while anything runs", () => {
  it.each([...Object.entries(HARMED), ...Object.entries(NOT_WRITTEN_OVER)])(
    "it refuses, and the record is as it was: %s",
    async (_name, harm) => {
      // Arrange
      const places = homeWithRecord();
      harm(places);
      const before = bytesIn(places.folder);
      runningHere(places, newId());

      // Act
      const ended = await reset(places);

      // Assert
      expect(ended).toStrictEqual({ is: "refused", running: [UNNAMED] });
      expect(bytesIn(places.folder)).toStrictEqual(before);
      expect(leftIn(places)).toStrictEqual([]);
    },
  );
});

describe("one that's running is named", () => {
  it("from the record: a run, and a suite of it", async () => {
    // Arrange
    const places = homeWithOne();
    for (const id of [RUN.id, ...SUITE_ID]) runningHere(places, id);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty(
      "running",
      expect.arrayContaining([
        { ...UNNAMED, who: "cl-rv1", what: "cl-rv1's check" },
        { ...UNNAMED, who: "cl-rv1", what: "cl-rv1's check: dalbo, unit" },
      ]),
    );
  });

  it("from the view, where the record can't be read", async () => {
    // Arrange
    const places = homeWithOne();
    const { record, lastChange, format } = opened(places);
    viewInFile(places, format).view(record.running(), lastChange());
    junk(places);
    runningHere(places, RUN.id);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("running", [
      { ...UNNAMED, who: "cl-rv1", what: "cl-rv1's check" },
    ]);
  });

  it("as somebody's, where nobody said who", async () => {
    // Arrange
    const places = homeWithRecord();
    const run = runOf({ who: null });
    change(places, { run, ended: [] });
    runningHere(places, run.id);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("running", [{ ...UNNAMED, what: "somebody's check" }]);
  });
});

describe("how quiet it is", () => {
  it.each([
    [119, false],
    [120, true],
  ])("for %i seconds: stuck is %s, as workers:tidy has it", async (seconds, stuck) => {
    // Arrange
    const places = homeWithRecord();
    runningHere(places, newId(), new Date(Date.parse(NOW) - seconds * 1000));

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("running", [{ ...UNNAMED, quietForSeconds: seconds, stuck }]);
  });
});

describe("a file that can't be looked at", () => {
  it("is running while there's a process of its number", async () => {
    // Arrange
    const places = homeWithRecord();
    cantBeLookedAt(places, newId(), process.pid);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toStrictEqual({
      is: "refused",
      running: [{ ...UNNAMED, quietForSeconds: null, stuck: null }],
    });
  });
});

describe("a file that nobody holds", () => {
  it("is one its suite left behind", async () => {
    // Arrange
    const places = homeWithRecord();
    writeFileSync(join(places.running, `${newId()}.${process.pid}`), "");

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("is", "put-right");
  });

  it("is nobody's once it's gone, since the folder was read", async () => {
    // Arrange
    const places = homeWithRecord();
    symlinkSync("gone", join(places.running, `${newId()}.${process.pid}`));

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("is", "put-right");
  });

  it("is nobody's once there's none", async () => {
    // Arrange
    const places = homeWithRecord();
    cantBeLookedAt(places, newId(), NOBODYS_PID);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("is", "put-right");
  });
});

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
    const holder = heldBy(places);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toStrictEqual({ is: "record-busy", aside: null });
    expect(leftIn(places)).toStrictEqual([]);

    // Act
    holder.letGo();
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });

    // Assert
    expect(suites.record.running()).toHaveLength(1);
  });
});
