import { writeFileSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { putInPlace } from "#src/node/making/made.ts";
import { folderPathSchema } from "#src/node/places.ts";
import {
  aHome,
  byHand,
  change,
  homeWithOne,
  NOTHING,
  ONE,
  opened,
  RUN,
} from "#tests/helpers/recordOnDisk.ts";

/** The record's file, where other dalbos make it, change it or are newer (slice-031h2). */

describe("a record made by another in the same moment", () => {
  it("is the one that's kept", () => {
    // Arrange
    const places = homeWithOne();
    const made = folderPathSchema.parse(`${places.record}.making`);
    writeFileSync(made, "");

    // Act
    putInPlace(made, places.record);

    // Assert
    expect(opened(places).record.running()).toStrictEqual([ONE]);
  });

  it("isn't taken for a folder that can't be written", () => {
    // Arrange
    const { record } = aHome();

    // Act
    const putting = () => {
      putInPlace(record, record);
    };

    // Assert
    expect(putting).toThrow("ENOENT");
  });
});

describe("the record, with other dalbos", () => {
  it("keeps what a newer one added, in a row this one changes", () => {
    // Arrange
    const places = homeWithOne();
    byHand(
      places,
      shownWords(
        "alter table check_runs add column mood text; update check_runs set mood = 'calm'",
      ),
      NOTHING,
    );

    // Act
    change(places, { run: { ...RUN, exitCode: 3 }, ended: [] });

    // Assert
    expect(
      byHand(places, NOTHING, shownWords("select mood, exitCode from check_runs")),
    ).toStrictEqual([{ mood: "calm", exitCode: 3 }]);
  });
});

describe("a record this dalbo can't use", () => {
  it("refuses this one where a newer one says it's too old", () => {
    // Arrange
    const places = aHome();
    opened(places);
    byHand(places, shownWords("update record_format set format = 2, oldestAllowed = 2"), NOTHING);

    // Act
    const opening = () => opened(places);

    // Assert
    expect(opening).toThrow("needs a dalbo that knows format 2");
  });

  it("names the file and the table of a row that's wrong", () => {
    // Arrange
    const places = homeWithOne();
    byHand(places, shownWords("update suites set package = 'NOT A NAME'"), NOTHING);
    const { record } = opened(places);

    // Act
    const reading = () => record.running();

    // Assert
    expect(reading).toThrow("shared.sqlite has a row in suites that can't be read");
  });
});
