import { readdirSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { openedToChange } from "#src/node/sqlite.ts";
import { SHARED_TABLES, suiteSchema } from "#src/sharedRecord.contract.ts";
import {
  aHome,
  byHand,
  change,
  homeWithOne,
  NOTHING,
  NOW,
  ONE,
  opened,
  RUN,
} from "#tests/helpers/recordOnDisk.ts";
import { having } from "#shared-test/rows.ts";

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
    expect(second.lastChange()).toStrictEqual({ number: 1, at: NOW });
    expect(first.record.running()).toStrictEqual([]);
    expect(readdirSync(places.folder).filter((name) => name.includes("making"))).toStrictEqual([]);
  });

  it("gives back what was written, each row by its schema", () => {
    // Arrange
    const places = homeWithOne();

    // Act
    const running = opened(places).record.running();

    // Assert
    expect(running).toStrictEqual([ONE]);
  });
});

describe("the record, of what happened", () => {
  it("keeps a suite that ended, frees its workers, and has a change for each thing that happened", () => {
    // Arrange
    const places = homeWithOne();

    // Act
    change(places, { ended: ENDED });

    // Assert
    expect(opened(places).record.running()).toStrictEqual([{ run: RUN, suites: [] }]);
    expect(
      byHand(places, NOTHING, shownWords("select * from changes order by number")).map(
        ({ what, used, limit }) => [what, used, limit],
      ),
    ).toStrictEqual([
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
    change(places, { run: RUN, ...waiting, ended: [] });

    // Assert
    expect(opened(places).record.running()).toStrictEqual([{ run: RUN, suites: [waiting] }]);
    expect(
      byHand(places, NOTHING, shownWords("select what from changes where number = 3")),
    ).toStrictEqual([{ what: "asked" }]);
  });
});

describe("the record's history", () => {
  it("keeps a run's exit code where whoever ends it doesn't know it", () => {
    // Arrange
    const places = homeWithOne();
    change(places, { run: { ...RUN, exitCode: 3 }, ended: [] });

    // Act
    change(places, { ended: [{ id: RUN.id, how: GONE, exitCode: null }] });

    // Assert
    expect(byHand(places, NOTHING, shownWords("select exitCode from check_runs"))).toStrictEqual([
      { exitCode: 3 },
    ]);
  });

  it("has a run's suites that ended, with how, and none that hasn't", () => {
    // Arrange
    const places = homeWithOne();
    const before = opened(places).record.endedOf(RUN.id);

    // Act
    change(places, { ended: ENDED });

    // Assert
    expect(before).toStrictEqual([]);
    expect(opened(places).record.endedOf(RUN.id)).toMatchObject([{ ended: "gone", endedAt: NOW }]);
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
    expect(columns).toStrictEqual(
      Object.values(SHARED_TABLES).map(({ shape }) => Object.keys(shape)),
    );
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
    expect(tried).toStrictEqual({ is: "done", answer: [{ is: "busy" }, []] });
  });

  it("that gives a worker out twice is refused, and leaves nothing of itself", () => {
    // Arrange
    const places = homeWithOne();
    const [again] = having(RUN, [2], {}).suites;

    // Act
    const twice = () => change(places, { ...again, ended: [] });

    // Assert
    expect(twice).toThrow("UNIQUE constraint failed: workers.worker");
    expect(opened(places).record.running()).toStrictEqual([ONE]);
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

    // Act
    const failing = () =>
      record.atOnce(() => {
        throw new Error("no");
      });

    // Assert
    expect(failing).toThrow("no");
    expect(change(places, { ended: [] })).toStrictEqual({ is: "done", answer: 0 });
  });
});
