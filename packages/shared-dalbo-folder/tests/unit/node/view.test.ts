import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { viewInFile } from "#src/node/view.ts";
import { aHome, homeWithOne, ONE, opened, RUN } from "#tests/helpers/recordOnDisk.ts";

/** The record as JSON in its file (slice-031h2, Design 4). */

describe("the view's file", () => {
  it("has what's running, whole, and says which change it shows", () => {
    // Arrange
    const places = homeWithOne();
    const { record, lastChange, format } = opened(places);
    const { view, viewShows } = viewInFile(places, format);

    // Act
    view(record.running(), lastChange());

    // Assert
    expect(JSON.parse(readFileSync(places.view, "utf8"))).toMatchObject({
      recordFormat: { format: 1 },
      runs: [{ id: RUN.id }],
      suites: ONE.suites.map(({ suite }) => ({ id: suite.id })),
      workers: [{ worker: 1 }, { worker: 2 }],
    });
    expect(viewShows()).toStrictEqual(lastChange());
    expect(readdirSync(places.folder).filter((name) => name.endsWith(".making"))).toStrictEqual([]);
  });

  it("is another file each time, so one who has it open reads the whole of the one before", () => {
    // Arrange
    const places = aHome();
    const { lastChange, format } = opened(places);
    const { view } = viewInFile(places, format);
    view([], lastChange());
    const before = statSync(places.view).ino;

    // Act
    view([], lastChange());

    // Assert
    expect(statSync(places.view).ino).not.toBe(before);
  });
});

describe("the change the view's file shows", () => {
  it("is none where there's no file, or it isn't one", () => {
    // Arrange
    const places = aHome();
    const { viewShows } = viewInFile(places, opened(places).format);
    const none = viewShows();

    // Act
    writeFileSync(places.view, "{");

    // Assert
    expect(none).toBeNull();
    expect(viewShows()).toBeNull();
  });
});

describe("the view's file, where it can't be written", () => {
  it("leaves nothing beside it where it can't be written", () => {
    // Arrange
    const places = aHome();
    const { lastChange, format } = opened(places);
    mkdirSync(places.view);

    // Act
    const writing = () => {
      viewInFile(places, format).view([], lastChange());
    };

    // Assert
    expect(writing).toThrow(places.view);
    expect(readdirSync(places.folder).filter((name) => name.endsWith(".making"))).toStrictEqual([]);
  });
});
