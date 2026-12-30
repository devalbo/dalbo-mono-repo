import { describe, expect, it } from "vitest";
import {
  asks,
  CHECK,
  type Count,
  opened,
  pidOf,
  progress,
} from "#tests/helpers/cases/processes.ts";
import {
  type MachineInMemory,
  machineInMemory,
  ALL_FOR_ONE,
} from "#tests/helpers/inMemory/machine.ts";

/** cl-rp1's cases 36 to 39 of slice-031h2: the view beside the record, on a computer in memory. */

const TWENTY: readonly Count[] = Array.from({ length: 20 }, (_, at) => at + 1);
/** A process that starts a run and ends it: two changes, in no time. */
const comesAndGoes = (machine: MachineInMemory, pid: Count) => {
  const its = opened(machine, pid, {});
  its.checkRunStarting(CHECK);
  its.checkRunEnding(0);
};

describe("36: whether the view is up to date", () => {
  it("is, once a change's second is over", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const its = opened(machine, 1, {});
    its.suiteStarting(asks({}));
    machine.seconds.pass(1);

    // Act
    const beside = its.viewBesideRecord();

    // Assert
    expect(beside).toMatchObject({ inSync: true });
    expect(beside.view?.number).toBe(beside.record.number);
  });

  it("isn't with an older one put there, and both changes are given", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const its = opened(machine, 1, {});
    const before = its.lastChange();
    its.suiteStarting(asks({}));
    machine.seconds.pass(1);
    machine.writesView(before);

    // Act
    const beside = its.viewBesideRecord();

    // Assert
    expect(beside).toStrictEqual({ inSync: false, record: its.lastChange(), view: before });
    expect(beside.record.number).toBeGreaterThan(before.number);
  });

  it("isn't, and says there's none, where there's no view", () => {
    // Arrange
    const its = opened(machineInMemory(14, ALL_FOR_ONE), 1, {});

    // Act
    const beside = its.viewBesideRecord();

    // Assert
    expect(beside).toMatchObject({ inSync: false, view: null });
  });
});

describe("37: written once a second at the most", () => {
  it("is written twice at the most for twenty processes that start in one, the last showing the last", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);

    // Act
    for (const pid of TWENTY) opened(machine, pid, {}).checkRunStarting(CHECK);
    machine.seconds.pass(1);

    // Assert
    expect(machine.views().length).toBeLessThanOrEqual(2);
    expect(machine.views().at(-1)?.number).toBe(machine.record.change());
  });

  it("is written by a process that ends straight after its change", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    comesAndGoes(machine, 1);
    comesAndGoes(machine, 2);

    // Act
    machine.seconds.ends(pidOf(2));

    // Assert
    expect(machine.views().at(-1)?.number).toBe(machine.record.change());
  });
});

describe("38 and 39: what the view is no part of", () => {
  it("stays up to date through progress and test files, which are no change", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const its = opened(machine, 1, {});
    its.suiteStarting(asks({}));
    machine.seconds.pass(1);
    const before = its.lastChange().number;

    // Act
    its.progressed(progress(3, "tests/unit/a.test.ts"));
    machine.seconds.pass(2);

    // Assert
    expect(its.lastChange().number).toBe(before);
    expect(its.viewBesideRecord().inSync).toBe(true);
  });

  it("doesn't stop a suite where it can't be written, and that's said", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const its = opened(machine, 1, {
      view: () => {
        throw new Error("no room for the view");
      },
    });

    // Act
    const had = its.suiteStarting(asks({}));
    machine.seconds.pass(1);

    // Assert
    expect(had).toBe(13);
    expect(machine.lines().join("\n")).toContain("no room for the view");
  });
});
