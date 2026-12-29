import { chmodSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { viewInFile } from "#src/node/view.ts";
import { change, homeWithOne, NOW, ONE, opened, RUN } from "#tests/helpers/recordOnDisk.ts";
import { newId } from "#tests/helpers/lifeFolder.ts";
import { HARMED, homeWithRecord, NOT_WRITTEN_OVER } from "#tests/helpers/reset/broken.ts";
import { cantBeLookedAt, runningHere } from "#tests/helpers/reset/others.ts";
import { bytesIn, leftIn, reset } from "#tests/helpers/reset/resetting.ts";
import { runOf } from "#shared-test/rows.ts";

/** What a reset stops for, with the record as it was (slice-031h6, Designs 2 to 4). */

const SUITE_ID = ONE.suites.map(({ suite }) => suite.id);
const UNNAMED = { who: null, what: null, pid: process.pid, quietForSeconds: 0, stuck: false };
/** No process has it: past the most this system gives. */
const NOBODYS_PID = 99_999_999;
const { "not SQLite's": junk } = NOT_WRITTEN_OVER;

describe("while anything runs", () => {
  it.each([...Object.entries(HARMED), ...Object.entries(NOT_WRITTEN_OVER)])(
    "a reset refuses, and the record is as it was: %s",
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
});

describe("one that's running is named, too,", () => {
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
});

describe("a file there's no leave to read", () => {
  it("is running", async () => {
    // Arrange
    const places = homeWithRecord();
    const id = newId();
    runningHere(places, id);
    chmodSync(join(places.running, `${id}.${process.pid}`), 0);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("is", "refused");
  });

  it("is nobody's once the process it names has ended", async () => {
    // Arrange
    const places = homeWithRecord();
    cantBeLookedAt(places, newId(), NOBODYS_PID);

    // Act
    const ended = await reset(places);

    // Assert
    expect(ended).toHaveProperty("is", "put-right");
  });
});
