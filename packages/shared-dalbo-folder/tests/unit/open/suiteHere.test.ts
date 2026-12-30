import { describe, expect, it, vi } from "vitest";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { SuiteProgress, SuiteStarting } from "#src/sharedDalboFolder.contract.ts";
import { takenWorkerSchema } from "#src/sharedRecord.contract.ts";
import { asking, ME, suitesOf } from "#tests/helpers/asking.ts";
import {
  type MachineInMemory,
  machineInMemory,
  processOn,
  ALL_FOR_ONE,
} from "#tests/helpers/inMemory/machine.ts";
import { runOf } from "#shared-test/rows.ts";

/** This process's own suite, through the interface (slice-031h2, Design 12), after cl-rp1's cases 13, 55 to 61. */

const fileSchema = takenWorkerSchema.shape.doing.unwrap();
const [A, B, C] = ["a", "b", "c"].map((name) => fileSchema.parse(`tests/unit/${name}.test.ts`));
const files = (...each: readonly (typeof A)[]) => each.filter((file) => file !== undefined);

/** A computer with one suite of ours started. */
const started = (given: Partial<SuiteStarting>) => {
  const machine = machineInMemory(14, ALL_FOR_ONE);
  const shared = openSharedDalboFolder(processOn(machine, ME));
  shared.suiteStarting(asking(given));
  return { machine, shared };
};
const doingOn = ({ record }: MachineInMemory) =>
  record
    .running()
    .flatMap(({ suites }) => suites.flatMap(({ workers }) => workers.map(({ doing }) => doing)));
const quiet: SuiteProgress = { done: 14, of: 20, files: files(A) };

describe("a suite asked for again in its process", () => {
  it("has the same number, and one row", () => {
    // Arrange
    const { machine, shared } = started({ most: 3 });

    // Act
    const again = shared.suiteStarting(asking({}));

    // Assert
    expect(again).toBe(3);
    expect(machine.record.suites.size).toBe(1);
  });
});

describe("a suite that has gone quiet", () => {
  it("fails at its 120th second with no part done, naming what it was on", () => {
    // Arrange
    const { machine, shared } = started({});
    shared.progressed(quiet);
    machine.seconds.pass(119);

    // Act
    const next = () => {
      machine.seconds.pass(1);
    };

    // Assert
    expect(next).toThrow(
      "no progress in 2 minutes: tests/unit/a.test.ts, 14 of 20; break it into smaller parts",
    );
  });

  it("fails before its first part too, between files", () => {
    // Arrange
    const { machine } = started({});

    // Act
    const next = () => {
      machine.seconds.pass(120);
    };

    // Assert
    expect(next).toThrow("no progress in 2 minutes: between files, 0 of 0");
  });

  it("doesn't where a part is done in time", () => {
    // Arrange
    const { machine, shared } = started({});
    machine.seconds.pass(119);
    shared.progressed(quiet);

    // Act
    machine.seconds.pass(119);

    // Assert
    expect(suitesOf(shared.runningChecks())).toMatchObject([{ done: 14, of: 20 }]);
  });
});

describe("a suite left open for a person", () => {
  it("is kept alive every 10 seconds for as long as they're away", () => {
    // Arrange
    const { machine, shared } = started({ most: 1, least: 1, typed: 1, watching: 1 });
    shared.waitsForPerson();

    // Act
    machine.seconds.pass(609);

    // Assert
    expect(machine.life.living()).toMatchObject([{ keptAt: "2026-12-24T15:07:00.000Z" }]);
  });

  it("is held to its progress again once a round starts", () => {
    // Arrange
    const { machine, shared } = started({ most: 1, least: 1, typed: 1, watching: 1 });
    shared.waitsForPerson();
    shared.progressed(quiet);

    // Act
    const hanging = () => {
      machine.seconds.pass(120);
    };

    // Assert
    expect(hanging).toThrow("no progress in 2 minutes");
  });

  it("is a throw for one that nobody has open", () => {
    // Arrange
    const { shared } = started({});

    // Act
    const waiting = () => {
      shared.waitsForPerson();
    };

    // Assert
    expect(waiting).toThrow("dalbo:unit isn't open for anybody to come back to");
  });
});

describe("how far a suite has got", () => {
  it("is told once a second at the most, each file on the worker it began on", () => {
    // Arrange
    const { machine, shared } = started({ most: 3 });
    shared.progressed({ done: 0, of: 3, files: files(A, B) });
    const first = doingOn(machine);

    // Act
    shared.progressed({ done: 1, of: 3, files: files(B, C) });

    // Assert
    expect(first).toStrictEqual([A, B, null]);
    expect(doingOn(machine)).toStrictEqual(first);
    machine.seconds.pass(1);
    expect(doingOn(machine)).toStrictEqual([C, B, null]);
  });

  it("is told at once after a quiet second, with when each file began", () => {
    // Arrange
    const { machine, shared } = started({ most: 1, least: 1 });
    shared.progressed({ done: 0, of: 3, files: files(A) });
    machine.seconds.pass(2);

    // Act
    shared.progressed({ done: 1, of: 3, files: files(B) });

    // Assert
    expect(machine.record.running().flatMap(({ suites }) => suites)).toMatchObject([
      { suite: { done: 1 }, workers: [{ doing: B, doingSince: "2026-12-24T14:57:02.000Z" }] },
    ]);
  });
});

describe("a suite that ends within the second", () => {
  it("has its last progress told before its end", () => {
    // Arrange
    const { machine, shared } = started({});
    shared.progressed({ done: 1, of: 3, files: [] });
    shared.progressed({ done: 3, of: 3, files: [] });

    // Act
    machine.seconds.ends(ME);

    // Assert
    expect([...machine.record.suites.values()]).toMatchObject([{ done: 3, ended: "finished" }]);
  });
});

describe("a suite that ends where the folder has gone", () => {
  it("says it couldn't be told of, and ends as it would have", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const needs = processOn(machine, ME);
    const living = vi.fn<typeof needs.life.living>(needs.life.living);
    openSharedDalboFolder({ ...needs, life: { ...needs.life, living } }).suiteStarting(asking({}));
    living.mockImplementation(() => {
      throw new Error("no such folder");
    });

    // Act
    machine.seconds.ends(ME);

    // Assert
    expect(machine.lines().at(-1)).toBe("not said that it ended: Error: no such folder");
    expect([...machine.record.suites.values()]).toMatchObject([{ ended: null }]);
  });
});

describe("how far a suite has got, where it can't be told", () => {
  it("is dropped where the record is busy, and keeps the suite alive all the same", () => {
    // Arrange
    const { machine, shared } = started({});
    machine.seconds.pass(5);
    machine.stopsInChange(runOf({}).id);

    // Act
    shared.progressed(quiet);

    // Assert
    expect(suitesOf(shared.runningChecks())).toMatchObject([{ done: 0 }]);
    expect(machine.life.living()).toMatchObject([{ keptAt: "2026-12-24T14:57:05.000Z" }]);
  });

  it("can't be told by a process with no suite", () => {
    // Arrange
    const shared = openSharedDalboFolder(processOn(machineInMemory(14, ALL_FOR_ONE), ME));

    // Act
    const telling = () => {
      shared.progressed(quiet);
    };

    // Assert
    expect(telling).toThrow("no suite has started in this process");
  });
});
