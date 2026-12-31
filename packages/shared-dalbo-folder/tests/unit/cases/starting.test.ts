import { describe, expect, it } from "vitest";
import { machineSettingsSchema } from "#src/machine.contract.ts";
import {
  asks,
  atEach,
  CHECK,
  type Count,
  everSuites,
  OPEN,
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

/** cl-rp1's cases 13 to 16 and 18 of slice-031h2, starting, those marked M: on a computer in memory of 14 cores, so 13 workers. */

/** The computer's settings till `second`, and from then on half its cores. */
const halvedAt = (machine: MachineInMemory, second: Count) => {
  const halved = machineSettingsSchema.parse({ pool: { coresPercent: 50 } });
  const { settings } = processOn(machine, pidOf(2));
  return () => (machine.life.seconds() < second ? settings() : halved);
};

describe("13 and 14: asked, by itself or in a run", () => {
  it("has the same answer asked twice, one row, and its workers taken once", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const its = opened(machine, 1, {});

    // Act
    const had = [its.suiteStarting(asks({ most: 6 })), its.suiteStarting(asks({ most: 6 }))];

    // Assert
    expect(had).toStrictEqual([6, 6]);
    expect(everSuites(machine)).toHaveLength(1);
    expect(machine.record.running().flatMap(({ suites }) => suites[0]?.workers)).toHaveLength(6);
  });

  it("is a run of its own, vitest, with one file for both, where it's in none", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);

    // Act
    opened(machine, 1, {}).suiteStarting(asks({}));

    // Assert
    expect([...machine.record.runs.values()].map(({ command }) => command)).toStrictEqual([
      "vitest",
    ]);
    expect(machine.life.living()).toHaveLength(1);
  });

  it("is a run of its own where the run it's told of has ended", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const command = opened(machine, 1, {});
    const run = command.checkRunStarting(CHECK);
    command.checkRunEnding(0);
    machine.seconds.ends(pidOf(1));

    // Act
    opened(machine, 2, {}).suiteStarting(asks({ run }));

    // Assert
    expect(suiteOf(machine, "dalbo").run).not.toBe(run);
    expect(machine.record.running().map((each) => each.run.command)).toStrictEqual(["vitest"]);
  });
});

describe("15: one that waits", () => {
  it("has a row with no workers, and is seen by anyone who looks", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const [first, looks] = [opened(machine, 1, {}), opened(machine, 3, {})];
    first.suiteStarting(asks({ package: "site" }));
    const seen: ReturnType<typeof looks.runningChecks>[number][] = [];
    machine.life.at(5, () => {
      seen.push(...looks.runningChecks());
    });
    machine.life.at(10, () => {
      machine.seconds.ends(pidOf(1));
    });

    // Act
    const had = opened(machine, 2, {}).suiteStarting(asks({}));

    // Assert
    const waiting = seen
      .flatMap(({ suites }) => suites)
      .find(({ suite }) => suite.package === "dalbo");
    expect(waiting).toMatchObject({ suite: { startedAt: null, had: null }, workers: [] });
    expect(had).toBe(13);
  });
});

describe("16: its patience", () => {
  it("waits out its patience for its most, and then has what's free", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    opened(machine, 1, {}).suiteStarting(asks({ package: "site", most: 8 }));

    // Act
    const had = opened(machine, 2, {}).suiteStarting(asks({ patienceMs: 30_000 }));

    // Assert
    expect([had, machine.life.seconds()]).toStrictEqual([5, 30]);
  });

  it("has its most at once where that comes free before its patience is over", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    opened(machine, 1, {}).suiteStarting(asks({ package: "site", most: 8 }));
    machine.life.at(12, () => {
      machine.seconds.ends(pidOf(1));
    });

    // Act
    const had = opened(machine, 2, {}).suiteStarting(asks({ patienceMs: 30_000 }));

    // Assert
    expect([had, machine.life.seconds()]).toStrictEqual([13, 12]);
  });
});

describe("17 and 19: what one that waits says", () => {
  it("is who it waits for, at each minute and nothing before the first", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const first = opened(machine, 1, {});
    first.suiteStarting(asks({ package: "site" }));
    const said: ReturnType<typeof machine.lines>["length"][] = [];
    const lines = () => machine.lines().filter((line) => line.startsWith("waits for")).length;
    atEach(machine, [30, 90], () => {
      first.progressed(progress(1));
    });
    atEach(machine, [59, 61, 119, 121], () => {
      said.push(lines());
    });
    machine.life.at(130, () => {
      machine.seconds.ends(pidOf(1));
    });

    // Act
    opened(machine, 2, {}).suiteStarting(asks({}));

    // Assert
    expect(said).toStrictEqual([0, 1, 1, 2]);
  });
});

describe("18: one that could never have its least", () => {
  it("is refused, with both numbers and the run left open named, and isn't in the queue after", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    opened(machine, 1, {}).suiteStarting(asks(OPEN));
    const mine = opened(machine, 2, {});

    // Act
    const asking = () => mine.suiteStarting(asks({ typed: 1, most: 13, least: 13 }));

    // Assert
    expect(asking).toThrow(/\b13\b/u);
    expect(asking).toThrow(/\b12\b/u);
    expect(asking).toThrow("process 1");
    expect(suiteOf(machine, "dalbo")).toMatchObject({ ended: "refused", startedAt: null });
    expect(machine.record.running().map(({ run }) => run.pid)).toStrictEqual([1]);
  });

  it("is refused where the limit is lowered as it waits", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    opened(machine, 1, {}).suiteStarting(asks({ package: "site" }));
    const mine = opened(machine, 2, { settings: halvedAt(machine, 5) });

    // Act
    const asking = () => mine.suiteStarting(asks({ typed: 1, most: 10, least: 10 }));

    // Assert
    expect(asking).toThrow(/\b10\b/u);
    expect(suiteOf(machine, "dalbo").ended).toBe("refused");
    expect(machine.life.seconds()).toBeLessThan(10);
  });
});
