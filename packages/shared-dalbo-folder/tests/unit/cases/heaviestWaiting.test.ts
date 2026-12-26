import { describe, expect, it } from "vitest";
import {
  type Asked,
  asks,
  type Count,
  opened,
  pidOf,
  suiteOf,
} from "#tests/helpers/cases/processes.ts";
import { type MachineInMemory, machineInMemory } from "#tests/helpers/machineInMemory.ts";

/** cl-rp1's cases 2, 5 to 7, 10, 19, 21 and 30 of slice-031h1, on a computer in memory: the heaviest as they ask, wait, end and are killed. */

const SCENARIOS: Asked = { package: "site", tests: "scenarios", usualSeconds: 2306 };
const MORE: Asked = { ...SCENARIOS, package: "bfg" };
const MIDDLING: Asked = { package: "store-tests", tests: "integration", usualSeconds: 89 };

/** Process 1's scenarios started on a computer, and something done as the clock comes to a second. */
const withScenarios = (second: Count, does: (machine: MachineInMemory) => void) => {
  const machine = machineInMemory();
  const had = opened(machine, 1).suiteStarting(asks(SCENARIOS));
  machine.life.at(second, () => {
    does(machine);
  });
  return { machine, had };
};
const ends = ({ seconds }: MachineInMemory) => {
  seconds.ends(pidOf(1));
};
/** Its process gone without a word, as by a kill or as the computer is restarted. */
const killed = (machine: MachineInMemory) => {
  machine.life.goes(suiteOf(machine, "site").id);
};

describe("2 and 6: a second of the heaviest", () => {
  it.each([
    ["ends", ends, "finished"],
    ["is killed", killed, "gone"],
  ])("waits, and has 9 once the first %s", (_what, goes, ended) => {
    // Arrange
    const { machine, had } = withScenarios(40, goes);

    // Act
    const second = opened(machine, 2).suiteStarting(asks(MORE));

    // Assert
    expect([had, second, machine.life.seconds()]).toEqual([9, 9, 40]);
    expect(suiteOf(machine, "site").ended).toBe(ended);
  });
});

describe("7: a computer that was restarted", () => {
  it("ends one that's in the record with no process, and its 9 are free at once", () => {
    // Arrange
    const { machine } = withScenarios(1, ends);
    killed(machine);

    // Act
    const next = opened(machine, 2).suiteStarting(asks(MORE));

    // Assert
    expect([next, machine.life.seconds()]).toEqual([9, 0]);
    expect(suiteOf(machine, "site").ended).toBe("gone");
  });
});

describe("5: the computer's settings", () => {
  it("let the heaviest have all 13 with none kept, and say from when a suite is one", () => {
    // Arrange
    const none = machineInMemory(14, { pool: { coresPercent: 95, keptFromHeaviest: 0 } });
    const later = machineInMemory(14, { pool: { coresPercent: 95, heaviestFromSeconds: 3000 } });

    // Act
    const had = [none, later].map((machine) => opened(machine, 1).suiteStarting(asks(SCENARIOS)));

    // Assert
    expect(had).toEqual([13, 13]);
  });
});

describe("19: a middling suite that's patient", () => {
  it("waits for its most till its patience is over, and then takes what there is", () => {
    // Arrange
    const { machine } = withScenarios(60, ends);

    // Act
    const had = opened(machine, 2).suiteStarting(asks({ ...MIDDLING, patienceMs: 30_000 }));

    // Assert
    expect([had, machine.life.seconds()]).toEqual([4, 30]);
  });
});

describe("21: a number over what the heaviest may have", () => {
  it("is refused, saying how many are kept, and by which setting", () => {
    // Arrange
    const its = opened(machineInMemory(), 1);

    // Act
    const asking = () => its.suiteStarting(asks({ ...SCENARIOS, typed: 1, most: 10, least: 10 }));

    // Assert
    expect(asking).toThrow(
      "site:scenarios needs 10 workers and could have 9 at the most: this computer has 13, and the heaviest suites have 9 between them, as 4 are kept free of them (pool.keptFromHeaviest in ~/.dalbo/settings.json)",
    );
  });
});

describe("30: scenarios never run on this computer", () => {
  it("may have all 13, and 9 once a whole run of them has passed", () => {
    // Arrange
    const machine = machineInMemory();
    const which = asks(SCENARIOS);
    const usually = (pid: Count) => {
      const its = opened(machine, pid);
      const had = its.suiteStarting({ ...which, usualSeconds: its.usualSeconds(which) });
      its.wholeRunTook(2306);
      machine.seconds.ends(pidOf(pid));
      return had;
    };

    // Act
    const had = [usually(1), usually(2)];

    // Assert
    expect(had).toEqual([13, 9]);
  });
});
