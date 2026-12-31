import { describe, expect, it } from "vitest";
import { another } from "#tests/helpers/asking.ts";
import {
  type Asked,
  asks,
  type Count,
  opened,
  pidOf,
  progress,
  suiteOf,
} from "#tests/helpers/cases/processes.ts";
import {
  type MachineInMemory,
  machineInMemory,
  processOn,
  ALL_FOR_ONE,
} from "#tests/helpers/inMemory/machine.ts";

/** cl-rp1's cases 19, 21 and 46 of slice-031h2, and the halves of 39 and 47 the others leave: who has the workers, and what's said. */

/** What's said in the first half minute by one that asks for so many, while another has all 13. */
const saidBy = (asked: Asked, machine: MachineInMemory) => {
  opened(machine, 1, {}).suiteStarting(asks({ package: "site" }));
  const said: ReturnType<typeof machine.lines>[number][] = [];
  machine.life.at(30, () => {
    said.push(...machine.lines());
    machine.seconds.ends(pidOf(1));
  });
  opened(machine, 2, {}).suiteStarting(asks(asked));
  return said;
};

describe("19: a typed number that holds the rest back", () => {
  it("says so as it starts to wait", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);

    // Act
    const said = saidBy({ typed: 1, most: 13, least: 13 }, machine);

    // Assert
    expect(said).toHaveLength(1);
    expect(said[0]).toContain("13");
  });

  it("says so beside one that's running, whatever that needed as it started", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    another(machine, 1, { least: 9 });

    // Act
    const said = saidBy({ typed: 1, most: 6, least: 6 }, machine);

    // Assert
    expect(said).toHaveLength(1);
  });

  it("says nothing where another that's waiting needs as many", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    another(machine, 0, { startedAt: null, had: null, least: 4, asked: 3 });

    // Act
    const said = saidBy({ typed: 1, most: 4, least: 4 }, machine);

    // Assert
    expect(said).toStrictEqual([]);
  });
});

describe("21: with no settings file", () => {
  it.each([
    [14, 13],
    [1, 1],
  ])("leaves one of %i cores free, and never the only one", (cores, most) => {
    // Arrange
    const its = opened(machineInMemory(cores, ALL_FOR_ONE), 1, {});

    // Act
    const inAll = its.workersInAll();

    // Assert
    expect(inAll).toBe(most);
  });
});

describe("39: a view changed by hand", () => {
  it("changes nobody's answer, though it says all is free", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const nothing = opened(machine, 9, {}).lastChange();
    opened(machine, 1, {}).suiteStarting(asks({ package: "site", most: 8 }));
    machine.writesView(nothing);

    // Act
    const had = opened(machine, 2, { viewShows: () => nothing }).suiteStarting(asks({}));

    // Assert
    expect(had).toBe(5);
  });
});

describe("46: ended, then freed", () => {
  it("has its workers still as it's being ended, and they're free only after", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    opened(machine, 1, {}).suiteStarting(asks({ package: "site", most: 6 }));
    machine.seconds.stops(pidOf(1));
    const { life } = processOn(machine, pidOf(2));
    const held: Count[] = [];
    const tidies = opened(machine, 2, {
      life: {
        ...life,
        end: (living) => {
          held.push(
            ...machine.record
              .running()
              .flatMap(({ suites }) => suites.flatMap(({ workers }) => workers))
              .map(({ worker }) => worker),
          );
          life.end(living);
        },
      },
    });

    // Act
    const tidied = tidies.tidyAbandoned();

    // Assert
    expect(held).toStrictEqual([1, 2, 3, 4, 5, 6]);
    expect(tidied.map(({ freed }) => freed)).toStrictEqual([held]);
  });
});

describe("47: a computer that sleeps three hours", () => {
  it("fails no suite of itself, which goes on as it wakes", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const its = opened(machine, 1, {});
    its.suiteStarting(asks({ package: "site" }));
    its.progressed(progress(1));

    // Act
    const sleeps = () => {
      machine.life.pause(10_800_000);
      machine.seconds.pass(60);
    };

    // Assert
    expect(sleeps).not.toThrow();
    expect(suiteOf(machine, "site").ended).toBeNull();
  });
});
