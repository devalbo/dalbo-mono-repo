import { readdirSync, writeFileSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { putInPlace } from "#src/node/made.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import { SHARED_TABLES, suiteSchema } from "#src/sharedRecord.contract.ts";
import {
  aHome,
  byHand,
  change,
  homeWithOne,
  NOW,
  ONE,
  opened,
  RUN,
} from "#tests/helpers/recordOnDisk.ts";
import { having } from "#tests/helpers/rows.ts";

/** The record in a real SQLite file (slice-031h2), after cl-rp1's cases 26 to 34. */

const GONE = suiteSchema.shape.ended.unwrap().parse("gone");
const ENDED = ONE.suites.map(({ suite }) => ({ id: suite.id, how: GONE, exitCode: null }));

describe("the record", () => {
  it("is made once, whole, and nothing else is left beside it", () => {
    // Arrange
    const places = aHome();
    const first = opened(places);

    // Act
    const second = opened(places);

    // Assert
    expect(second.lastChange()).toEqual({ number: 1, at: NOW });
    expect(first.record.running()).toEqual([]);
    expect(readdirSync(places.folder).filter((name) => name.includes("making"))).toEqual([]);
  });

  it("gives back what was written, each row by its schema", () => {
    // Arrange
    const places = homeWithOne();

    // Act
    const running = opened(places).record.running();

    // Assert
    expect(running).toEqual([ONE]);
  });
});

describe("the record, of what happened", () => {
  it("keeps a suite that ended, frees its workers, and has a change for each thing that happened", () => {
    // Arrange
    const places = homeWithOne();

    // Act
    change(places, { ended: ENDED });

    // Assert
    expect(opened(places).record.running()).toEqual([{ run: RUN, suites: [] }]);
    expect(
      byHand(places, "select 1", "select * from changes order by number").map(
        ({ what, used, limit }) => [what, used, limit],
      ),
    ).toEqual([
      ["made", 0, 1],
      ["run-started", 0, 13],
      ["started", 2, 13],
      ["ended", 0, 13],
    ]);
  });

  it("has a suite that waits, with no workers, and says it asked", () => {
    // Arrange
    const places = aHome();
    const [waiting] = having(RUN, [], { startedAt: null, had: null }).suites;

    // Act
    change(places, { run: RUN, suite: waiting?.suite, ended: [] });

    // Assert
    expect(opened(places).record.running()).toEqual([{ run: RUN, suites: [waiting] }]);
    expect(byHand(places, "select 1", "select what from changes where number = 3")).toEqual([
      { what: "asked" },
    ]);
  });
});

describe("the record's file", () => {
  it("has the columns of its schemas, and no other", () => {
    // Arrange
    const places = aHome();
    opened(places);
    const connection = openedToChange(places.record);

    // Act
    const columns = Object.keys(SHARED_TABLES).map((table) =>
      connection.all(shownWords(`pragma table_info(${table})`)).map(({ name }) => name),
    );

    // Assert
    connection.close();
    expect(columns).toEqual(Object.values(SHARED_TABLES).map(({ shape }) => Object.keys(shape)));
  });
});

describe("a change", () => {
  it("is refused as busy while another is being made, and a read isn't", () => {
    // Arrange
    const places = aHome();
    const { record } = opened(places);
    const other = opened(places);

    // Act
    const tried = record.atOnce(() => ({
      changes: { ended: [] },
      answer: [
        other.record.atOnce(() => ({ changes: { ended: [] }, answer: 0 })),
        other.record.running(),
      ],
    }));

    // Assert
    expect(tried).toEqual({ is: "done", answer: [{ is: "busy" }, []] });
  });

  it("that gives a worker out twice is refused, and leaves nothing of itself", () => {
    // Arrange
    const places = homeWithOne();
    const [again] = having(RUN, [2]).suites;

    // Act
    const twice = () => change(places, { ...again, ended: [] });

    // Assert
    expect(twice).toThrow("UNIQUE constraint failed: workers.worker");
    expect(opened(places).record.running()).toEqual([ONE]);
  });
});

describe("a change that's told, or fails", () => {
  it("tells how far a suite has got, and is no change of the record's number", () => {
    // Arrange
    const places = homeWithOne();
    const [its] = ONE.suites;
    const progress = suiteSchema
      .pick({ id: true, done: true, of: true, progressAt: true })
      .parse({ id: its?.suite.id, done: 12, of: 60, progressAt: NOW });
    const doing = [{ worker: 1, doing: null, doingSince: NOW }];

    // Act
    change(places, { progress, doing, ended: [] });

    // Assert
    expect(opened(places).record.running()).toMatchObject([
      { suites: [{ suite: { done: 12, of: 60 }, workers: [{ doingSince: NOW }, {}] }] },
    ]);
    expect(opened(places).lastChange().number).toBe(3);
  });
});

describe("a change that can't be made", () => {
  it("made inside itself is a throw, and never taken for busy", () => {
    // Arrange
    const { record } = opened(aHome());
    const inside = () => record.atOnce(() => ({ changes: { ended: [] }, answer: 0 }));

    // Act
    const nested = () => record.atOnce(() => ({ changes: { ended: [] }, answer: inside() }));

    // Assert
    expect(nested).toThrow("cannot start a transaction within a transaction");
  });

  it("whose work throws leaves the record free for the next", () => {
    // Arrange
    const places = aHome();
    const { record } = opened(places);
    const failing = () =>
      record.atOnce(() => {
        throw new Error("no");
      });

    // Act
    const why = expect(failing);

    // Assert
    why.toThrow("no");
    expect(change(places, { ended: [] })).toEqual({ is: "done", answer: 0 });
  });
});

describe("a record made by another in the same moment", () => {
  it("is the one that's kept", () => {
    // Arrange
    const places = homeWithOne();
    const made = folderPathSchema.parse(`${places.record}.making`);
    writeFileSync(made, "");

    // Act
    putInPlace(made, places.record);

    // Assert
    expect(opened(places).record.running()).toEqual([ONE]);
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
      "alter table check_runs add column mood text; update check_runs set mood = 'calm'",
    );

    // Act
    change(places, { run: { ...RUN, exitCode: 3 }, ended: [] });

    // Assert
    expect(byHand(places, "select 1", "select mood, exitCode from check_runs")).toEqual([
      { mood: "calm", exitCode: 3 },
    ]);
  });
});

describe("a record this dalbo can't use", () => {
  it("refuses this one where a newer one says it's too old", () => {
    // Arrange
    const places = aHome();
    opened(places);
    byHand(places, "update record_format set format = 2, oldestAllowed = 2");

    // Act
    const opening = () => opened(places);

    // Assert
    expect(opening).toThrow("needs a dalbo that knows format 2");
  });

  it("names the file and the table of a row that's wrong", () => {
    // Arrange
    const places = homeWithOne();
    byHand(places, "update suites set package = 'NOT A NAME'");
    const { record } = opened(places);

    // Act
    const reading = () => record.running();

    // Assert
    expect(reading).toThrow("shared.sqlite has a row in suites that can't be read");
  });
});
