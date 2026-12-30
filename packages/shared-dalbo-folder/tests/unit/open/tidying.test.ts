import { describe, expect, it } from "vitest";
import { abandonedTidied } from "#src/open/tidying.ts";
import {
  type MachineInMemory,
  machineInMemory,
  processOn,
  ALL_FOR_ONE,
} from "#tests/helpers/inMemory/machine.ts";
import { having, runOf, upTo } from "#shared-test/rows.ts";

/** The bookkeeping by itself (slice-031h2, Design 7), after cl-rp1's cases 45, 48 and 50. */

const ME = 501;

/** A run whose command is there, and its one suite, which has the first 4 workers. */
const oneGoing = (machine: MachineInMemory) => {
  const run = runOf({ pid: 70 });
  const { suites } = having(run, upTo(4), { pid: 77 });
  machine.record.apply({ run, ended: [] }, machine.life.now());
  machine.life.holds(run.id, run.pid, true);
  for (const { suite, workers } of suites) {
    machine.record.apply({ suite, workers, ended: [] }, machine.life.now());
    machine.life.holds(suite.id, suite.pid, true);
  }
  return { run, ids: suites.map(({ suite }) => suite.id) };
};

describe("tidying", () => {
  it("does nothing where each that's there tells of itself", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    oneGoing(machine);
    const before = machine.record.running();

    // Act
    const tidied = abandonedTidied(processOn(machine, ME));

    // Assert
    expect(tidied).toStrictEqual([]);
    expect(machine.record.running()).toStrictEqual(before);
  });

  it("frees at once the workers of one that has gone, and says whose they were", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const { run, ids } = oneGoing(machine);
    for (const id of ids) machine.life.goes(id);

    // Act
    const tidied = abandonedTidied(processOn(machine, ME));

    // Assert
    expect(tidied).toMatchObject([{ run: { who: run.who, command: "check" }, freed: upTo(4) }]);
    expect(machine.record.running()).toStrictEqual([{ run, suites: [] }]);
  });
});

describe("tidying what's stopped, or has nobody to read it", () => {
  it("ends one that's stopped after its 120 looks, though it's inside a change", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const { ids } = oneGoing(machine);
    for (const id of ids) machine.stopsInChange(id);

    // Act
    const tidied = abandonedTidied(processOn(machine, ME));

    // Assert
    expect(machine.ended()).toStrictEqual(ids);
    expect(tidied.map(({ freed }) => freed)).toStrictEqual([upTo(4)]);
    expect(machine.life.seconds()).toBe(120);
  });

  it("ends the suites of a run whose command has gone, and the run with them", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const { run, ids } = oneGoing(machine);
    machine.life.goes(run.id);

    // Act
    const tidied = abandonedTidied(processOn(machine, ME));

    // Assert
    expect(machine.ended()).toStrictEqual(ids);
    expect(tidied).toHaveLength(1);
    expect(machine.record.running()).toStrictEqual([]);
  });

  it("ends one that has no row yet, by its file", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const { id } = runOf({});
    machine.life.holds(id, 88, false);

    // Act
    const tidied = abandonedTidied(processOn(machine, ME));

    // Assert
    expect(tidied).toStrictEqual([]);
    expect(machine.ended()).toStrictEqual([id]);
  });
});
