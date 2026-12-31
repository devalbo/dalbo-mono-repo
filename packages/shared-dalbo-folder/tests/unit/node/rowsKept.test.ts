import { availableParallelism } from "node:os";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { placesIn } from "#src/node/places.ts";
import { suiteSchema, takenWorkerSchema } from "#src/sharedRecord.contract.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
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
import { having, runOf } from "#shared-test/rows.ts";
import { aHome as aHomeFolder } from "#tests/helpers/underHome.ts";

/** What slice-057d's review found that no test held of the record's rows, by faults put in on purpose. */

const GONE = suiteSchema.shape.ended.unwrap().parse("gone");
const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");

describe("two runs in the record", () => {
  it("have each its own suites, and not the other's", () => {
    // Arrange
    const places = homeWithOne();
    const other = having(runOf({}), [3], {});
    const [its] = other.suites;

    // Act
    change(places, { run: other.run, ...its, ended: [] });

    // Assert
    const running = opened(places).record.running();
    expect(running.find(({ run }) => run.id === RUN.id)).toStrictEqual(ONE);
    expect(running.find(({ run }) => run.id === other.run.id)).toStrictEqual(other);
  });

  it("have each its own that ended, first to last", () => {
    // Arrange
    const places = aHome();
    const run = runOf({});
    const all = [
      having(run, [1], { asked: 2 }),
      having(run, [2], { asked: 1 }),
      having(runOf({}), [3], {}),
    ];
    for (const each of all) {
      const [its] = each.suites;
      change(places, { run: each.run, ...its, ended: [] });
    }
    const ids = all.flatMap(({ suites }) => suites.map(({ suite }) => suite.id));

    // Act
    change(places, { ended: ids.map((id) => ({ id, how: GONE, exitCode: null })) });

    // Assert
    const ended = opened(places).record.endedOf(run.id);
    expect(ended.map(({ asked }) => asked)).toStrictEqual([1, 2]);
  });
});

describe("a suite in the record", () => {
  it("has the file its worker is on, and then how it ended", () => {
    // Arrange
    const places = homeWithOne();
    const doing = takenWorkerSchema.shape.doing.parse("tests/a.test.ts");
    const doings = [{ worker: 1, doing, doingSince: NOW }];

    // Act
    change(places, { doing: doings, ended: [] });

    // Assert
    const [run] = opened(places).record.running();
    expect(run?.suites.map(({ workers }) => workers.map((its) => its.doing))).toStrictEqual([
      [doing, null],
    ]);
    const ended = ONE.suites.map(({ suite }) => ({ id: suite.id, how: FINISHED, exitCode: null }));
    change(places, { ended });
    expect(opened(places).record.endedOf(RUN.id)).toMatchObject([{ ended: "finished" }]);
  });
});

describe("a change on this computer", () => {
  it("is kept with the limit there was", () => {
    // Arrange
    const home = aHomeFolder();
    const { record } = needsOnNode({ home, checked: CHECKED });

    // Act
    record.atOnce(() => ({ changes: { run: runOf({}), ended: [] }, answer: null }));

    // Assert
    const asked = shownWords(`select "limit" from changes where what = 'run-started'`);
    expect(byHand(placesIn(home), NOTHING, asked).map(({ limit }) => limit)).toStrictEqual([
      Math.max(1, Math.floor(availableParallelism() * 0.95)),
    ]);
  });
});
