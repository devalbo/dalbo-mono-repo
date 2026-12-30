import { describe, expect, it } from "vitest";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import { checkRunStartingSchema, type SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { another, asking, ME, OTHER, suitesOf } from "#tests/helpers/asking.ts";
import { machineInMemory, processOn, ALL_FOR_ONE } from "#tests/helpers/inMemory/machine.ts";
import { runOf } from "#shared-test/rows.ts";

/** Runs, the view and the ends of both, through the interface (slice-031h2), after cl-rp1's cases 33, 36 to 39 and 51. */

const CHECK = checkRunStartingSchema.parse({
  command: "check:all",
  purpose: "the candidate of slice-044",
  workspace: "dalbo-mono-repo",
});
const opened = (given: Partial<SharedFolderNeeds>) => {
  const machine = machineInMemory(14, ALL_FOR_ONE);
  const shared = openSharedDalboFolder({ ...processOn(machine, ME), ...given });
  return { machine, shared };
};

describe("a run", () => {
  it("is there with its command, kept alive every 10 seconds, and ends with its exit code", () => {
    // Arrange
    const { machine, shared } = opened({});
    const id = shared.checkRunStarting(CHECK);
    machine.seconds.pass(19);
    const kept = machine.life.living();

    // Act
    const abandoned = shared.checkRunEnding(1);

    // Assert
    expect(kept).toMatchObject([{ id, keptAt: "2026-12-24T14:57:10.000Z" }]);
    expect(abandoned).toStrictEqual([]);
    expect(shared.runningChecks()).toStrictEqual([]);
    expect(machine.record.runs.get(id)).toMatchObject({ ...CHECK, exitCode: 1 });
  });

  it("waits where another has the record, and ends it once it's given no sign for 2 minutes", () => {
    // Arrange
    const { machine, shared } = opened({});
    const stuck = another(machine, 4, {});
    machine.stopsInChange(stuck);

    // Act
    const id = shared.checkRunStarting(CHECK);

    // Assert
    expect(machine.ended()).toStrictEqual([stuck]);
    expect(machine.life.seconds()).toBe(120);
    expect(shared.runningChecks()).toMatchObject([{ run: { id }, suites: [] }]);
  });
});

describe("a run that ends", () => {
  it("is told of its suites that were ended as abandoned, and of no other", () => {
    // Arrange
    const { machine, shared } = opened({});
    const run = shared.checkRunStarting(CHECK);
    for (const pid of [61, 62]) {
      openSharedDalboFolder(processOn(machine, pid)).suiteStarting(asking({ run, most: 6 }));
    }
    machine.seconds.stops(61);
    machine.life.at(60, () => {
      machine.seconds.ends(62);
    });
    openSharedDalboFolder(processOn(machine, OTHER)).suiteStarting(asking({ least: 12 }));

    // Act
    const abandoned = shared.checkRunEnding(1);

    // Assert
    expect(abandoned).toMatchObject([{ run: { command: "check:all" }, suite: { pid: 61 } }]);
  });

  it("can't be ended by a process that started none", () => {
    // Arrange
    const { shared } = opened({});

    // Act
    const ending = () => shared.checkRunEnding(0);

    // Assert
    expect(ending).toThrow("no run has started in this process");
  });
});

describe("a run that ends before a suite of it", () => {
  it("isn't ended while a suite of it is there, and has its exit code when that goes", () => {
    // Arrange
    const { machine, shared } = opened({});
    const run = shared.checkRunStarting(CHECK);
    openSharedDalboFolder(processOn(machine, 61)).suiteStarting(asking({ run, most: 6 }));
    shared.checkRunEnding(0);
    const still = suitesOf(shared.runningChecks());
    machine.seconds.ends(ME);
    machine.life.goes(run);

    // Act
    machine.seconds.ends(61);
    shared.tidyAbandoned();

    // Assert
    expect(still).toMatchObject([{ pid: 61, had: 6 }]);
    expect(shared.runningChecks()).toStrictEqual([]);
    expect(machine.record.runs.get(run)?.exitCode).toBe(0);
  });
});

describe("a suite's process that ends by itself", () => {
  it("has finished, with its run where it was one by itself", () => {
    // Arrange
    const { machine, shared } = opened({});
    shared.suiteStarting(asking({}));

    // Act
    machine.seconds.ends(ME);

    // Assert
    expect(shared.runningChecks()).toStrictEqual([]);
    expect([...machine.record.suites.values()]).toMatchObject([{ ended: "finished" }]);
  });

  it("is gone where the record was busy, and its workers are free in the next change", () => {
    // Arrange
    const { machine, shared } = opened({});
    shared.suiteStarting(asking({}));
    const stuck = runOf({}).id;
    machine.stopsInChange(stuck);
    machine.seconds.ends(ME);
    machine.ends(stuck);

    // Act
    const next = openSharedDalboFolder(processOn(machine, OTHER)).suiteStarting(asking({}));

    // Assert
    expect(next).toBe(13);
    expect([...machine.record.suites.values()][0]?.ended).toBe("gone");
  });
});

describe("the view", () => {
  it("is in sync after a change, written twice at the most for many in a second", () => {
    // Arrange
    const { machine, shared } = opened({});
    shared.checkRunStarting(CHECK);
    shared.checkRunEnding(0);

    // Act
    machine.seconds.pass(1);

    // Assert
    expect(machine.views()).toHaveLength(2);
    expect(shared.viewBesideRecord().inSync).toBe(true);
  });

  it("shows the last change of a process that ends right after it", () => {
    // Arrange
    const { machine, shared } = opened({});
    shared.suiteStarting(asking({}));

    // Act
    machine.seconds.ends(ME);

    // Assert
    expect(shared.viewBesideRecord().inSync).toBe(true);
  });

  it("shows it too where the process is a run and its suite", () => {
    // Arrange
    const { machine, shared } = opened({});
    shared.suiteStarting(asking({ run: shared.checkRunStarting(CHECK) }));

    // Act
    machine.seconds.ends(ME);

    // Assert
    expect(shared.viewBesideRecord().inSync).toBe(true);
  });
});

describe("the view, not as the record is", () => {
  it("isn't in sync once another has changed the record", () => {
    // Arrange
    const { machine, shared } = opened({});
    shared.suiteStarting(asking({ most: 4 }));
    const before = shared.viewBesideRecord().inSync;

    // Act
    machine.record.apply({ run: runOf({}), ended: [] }, machine.life.now());

    // Assert
    expect(before).toBe(true);
    expect(shared.viewBesideRecord().inSync).toBe(false);
  });

  it("isn't in sync", () => {
    // Arrange
    const { shared } = opened({});

    // Act
    const beside = shared.viewBesideRecord();

    // Assert
    expect(beside).toMatchObject({ view: null, inSync: false });
  });

  it("that can't be written is said, and the suite starts", () => {
    // Arrange
    const { machine, shared } = opened({
      view: () => {
        throw new Error("no room");
      },
    });

    // Act
    const many = shared.suiteStarting(asking({}));

    // Assert
    expect(many).toBe(13);
    expect(machine.lines()).toStrictEqual([
      "the view of ~/.dalbo can't be written: Error: no room",
    ]);
  });
});

describe("what's asked of it", () => {
  it("is how many workers there are in all, and the tidying, which shows what it freed", () => {
    // Arrange
    const { machine, shared } = opened({});
    machine.life.goes(another(machine, 4, {}));

    // Act
    const tidied = shared.tidyAbandoned();

    // Assert
    expect(shared.workersInAll()).toBe(13);
    expect(tidied).toHaveLength(1);
    expect(machine.views()).toHaveLength(1);
  });
});
