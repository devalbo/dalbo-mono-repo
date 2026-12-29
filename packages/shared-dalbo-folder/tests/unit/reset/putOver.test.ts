import { rmSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { newRecordAt } from "#src/node/making/made.ts";
import { type FolderPath, folderPathSchema, type Places } from "#src/node/places.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import { putOver } from "#src/reset/putOver.ts";
import { homeWithOne, NOW } from "#tests/helpers/recordOnDisk.ts";
import { bytesIn } from "#tests/helpers/reset/resetting.ts";

/** What SQLite's `backup()` is relied on for, on whichever Node this is (slice-031h6, "What it rests on"). */

const newBeside = ({ folder }: Places): FolderPath => {
  const made = folderPathSchema.parse(`${folder}/new.sqlite`);
  newRecordAt(made, NOW);
  return made;
};
const LONG = 5000;
const throws = () => {
  throw new Error("the folder can't be read");
};
const throwsTorn = () => {
  throw Object.assign(new Error("torn, by the look"), { errcode: 11 });
};
const slow = () => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
  return null;
};

describe("the look under the lock", () => {
  it("is made once, while nobody else can change the record", async () => {
    // Arrange
    const places = homeWithOne();
    const looks: ("busy" | "free")[] = [];
    const look = () => {
      const other = openedToChange(places.record);
      try {
        other.exec(shownWords("begin immediate"));
        looks.push("free");
      } catch {
        looks.push("busy");
      } finally {
        other.close();
      }
      return null;
    };

    // Act
    const over = await putOver(newBeside(places), places.record, { look, busyAfter: LONG });

    // Assert
    expect(over).toStrictEqual({ is: "over" });
    expect(looks).toStrictEqual(["busy"]);
  });
});

describe("a look", () => {
  it("that throws stops it, and the old record is as it was", async () => {
    // Arrange
    const places = homeWithOne();
    const before = bytesIn(places.folder);

    // Act
    const over = putOver(newBeside(places), places.record, { look: throws, busyAfter: LONG });

    // Assert
    await expect(over).rejects.toThrow("the folder can't be read");
    expect(bytesIn(places.folder)).toStrictEqual(before);
  });

  it("that throws what SQLite says of a torn file is still a throw, and never a reason to cut the record", async () => {
    // Arrange
    const places = homeWithOne();
    const busyAfter = LONG;

    // Act
    const over = putOver(newBeside(places), places.record, { look: throwsTorn, busyAfter });

    // Assert
    await expect(over).rejects.toThrow("torn, by the look");
  });

  it("may take as long as it needs: the wait is for the lock alone", async () => {
    // Arrange
    const places = homeWithOne();

    // Act
    const over = await putOver(newBeside(places), places.record, { look: slow, busyAfter: 100 });

    // Assert
    expect(over).toStrictEqual({ is: "over" });
  });
});

describe("a new record", () => {
  it("of one page is refused before it starts, since SQLite would never ask for the look", async () => {
    // Arrange
    const places = homeWithOne();
    const before = bytesIn(places.folder);
    const made = folderPathSchema.parse(`${places.folder}/one-page.sqlite`);
    const one = openedToChange(made);
    one.exec(shownWords("pragma user_version = 1"));
    one.close();

    // Act
    const over = putOver(made, places.record, { look: () => null, busyAfter: LONG });

    // Assert
    await expect(over).rejects.toThrow("page_count");
    expect(bytesIn(places.folder)).toStrictEqual(before);
  });

  it("in a folder that isn't there is a throw, and never taken for a record to cut", async () => {
    // Arrange
    const places = homeWithOne();
    const made = newBeside(places);
    rmSync(places.record);
    const nowhere = folderPathSchema.parse(`${places.folder}/nowhere/shared.sqlite`);

    // Act
    const over = putOver(made, nowhere, { look: () => null, busyAfter: LONG });

    // Assert
    await expect(over).rejects.toThrow("unable to open database file");
  });
});
