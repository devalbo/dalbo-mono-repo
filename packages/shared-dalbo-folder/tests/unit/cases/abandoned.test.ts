import { describe, expect, it } from "vitest";
import type { SharedDalboFolder } from "#src/sharedDalboFolder.contract.ts";
import {
  type Asked,
  asks,
  atEach,
  CHECK,
  every,
  OPEN,
  opened,
  pidOf,
  progress,
  suiteOf,
} from "#tests/helpers/cases/processes.ts";
import { machineInMemory, ALL_FOR_ONE } from "#tests/helpers/inMemory/machine.ts";

/** cl-rp1's cases 40 to 42, 47, 48, 50, 51 and 56 of slice-031h2, those marked M: who's abandoned, and who isn't. */

/** A computer with one suite on it, of `site`, that has all 13, by a process of its own. */
const withOne = (more: Asked) => {
  const machine = machineInMemory(14, ALL_FOR_ONE);
  const its = opened(machine, 1, {});
  its.suiteStarting(asks({ package: "site", ...more }));
  return { machine, its };
};

describe("40, 41 and 47: one that's still going", () => {
  it.each([
    ["in a run", (command: SharedDalboFolder) => command.checkRunStarting(CHECK)],
    ["by itself", () => null],
  ])("is waited for ten minutes, and nobody is ended: %s", (_what, runOn) => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const run = runOn(opened(machine, 9, {}));
    const its = opened(machine, 1, {});
    its.suiteStarting(asks({ package: "site", run }));
    atEach(machine, every(20, 580), (done) => {
      its.progressed(progress(done));
    });
    machine.life.at(600, () => {
      machine.seconds.ends(pidOf(1));
    });

    // Act
    const had = opened(machine, 2, {}).suiteStarting(asks({}));

    // Assert
    expect([had, machine.life.seconds()]).toStrictEqual([13, 600]);
    expect(machine.ended()).toStrictEqual([]);
  });

  it("isn't ended where the computer slept three hours between two looks", () => {
    // Arrange
    const { machine, its } = withOne({});
    its.progressed(progress(1));
    machine.life.at(5, () => {
      machine.life.pause(10_800_000);
    });
    machine.life.at(10_808, () => {
      machine.seconds.ends(pidOf(1));
    });

    // Act
    const had = opened(machine, 2, {}).suiteStarting(asks({}));

    // Assert
    expect(had).toBe(13);
    expect(machine.ended()).toStrictEqual([]);
  });
});

describe("42: one whose keepalive stands still", () => {
  it("is there for two minutes of looks, then ended, and the one that waits starts", () => {
    // Arrange
    const { machine } = withOne({});
    machine.seconds.stops(pidOf(1));
    const there: ReturnType<typeof machine.ended>["length"][] = [];
    machine.life.at(118, () => {
      there.push(machine.ended().length);
    });

    // Act
    const had = opened(machine, 2, {}).suiteStarting(asks({}));

    // Assert
    expect(there).toStrictEqual([0]);
    expect(machine.ended()).toStrictEqual([suiteOf(machine, "site").id]);
    expect(suiteOf(machine, "site").ended).toBe("abandoned");
    expect(had).toBe(13);
    expect(machine.life.seconds()).toBeLessThanOrEqual(121);
  });

  it("starts again from none where it moves just before", () => {
    // Arrange
    const { machine, its } = withOne({});
    machine.seconds.stops(pidOf(1));
    machine.life.at(118, () => {
      its.progressed(progress(1));
    });

    // Act
    opened(machine, 2, {}).suiteStarting(asks({}));

    // Assert
    expect(machine.life.seconds()).toBeGreaterThanOrEqual(237);
  });
});

describe("48 and 50: nobody waiting, and tidying by hand", () => {
  it("leaves one that's stopped alone, for as long as nobody waits", () => {
    // Arrange
    const { machine } = withOne({ most: 4 });
    machine.seconds.stops(pidOf(1));
    const other = opened(machine, 2, {});
    other.suiteStarting(asks({ ...OPEN, package: "dalbo" }));
    other.waitsForPerson();

    // Act
    machine.seconds.pass(600);

    // Assert
    expect(machine.ended()).toStrictEqual([]);
    expect(suiteOf(machine, "site").ended).toBeNull();
  });

  it("gives nothing back and changes nothing where nobody's abandoned", () => {
    // Arrange
    const { machine, its } = withOne({});
    atEach(machine, every(20, 200), (done) => {
      its.progressed(progress(done));
    });
    const before = machine.record.change();

    // Act
    const tidied = opened(machine, 3, {}).tidyAbandoned();

    // Assert
    expect(tidied).toStrictEqual([]);
    expect(machine.record.change()).toBe(before);
  });

  it("says whose it was, and which workers are free", () => {
    // Arrange
    const { machine } = withOne({ most: 5 });
    machine.seconds.stops(pidOf(1));

    // Act
    const tidied = opened(machine, 3, {}).tidyAbandoned();

    // Assert
    expect(tidied).toMatchObject([
      { run: { command: "vitest" }, suite: { package: "site" }, freed: [1, 2, 3, 4, 5] },
    ]);
    expect(machine.record.running()).toStrictEqual([]);
  });
});

describe("51: what a run's command is told as it ends", () => {
  it("is its suites that were ended as abandoned, and never one that ended by itself", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const command = opened(machine, 9, {});
    const run = command.checkRunStarting(CHECK);
    opened(machine, 1, {}).suiteStarting(asks({ package: "failed", run, most: 5 }));
    machine.seconds.ends(pidOf(1));
    opened(machine, 2, {}).suiteStarting(asks({ package: "stuck", run }));
    machine.seconds.stops(pidOf(2));
    opened(machine, 3, {}).tidyAbandoned();

    // Act
    const told = command.checkRunEnding(1);

    // Assert
    expect(told.map(({ suite }) => suite.package)).toStrictEqual(["stuck"]);
  });
});

describe("56: one a person has open, idle, with another waiting", () => {
  it("is still there after ten minutes", () => {
    // Arrange
    const { machine, its } = withOne(OPEN);
    its.waitsForPerson();
    const between = opened(machine, 4, {});
    between.suiteStarting(asks({ package: "between", most: 12 }));
    atEach(machine, every(20, 580), (done) => {
      between.progressed(progress(done));
    });
    machine.life.at(600, () => {
      machine.seconds.ends(pidOf(4));
    });

    // Act
    const had = opened(machine, 2, {}).suiteStarting(asks({}));

    // Assert
    expect(had).toBe(12);
    expect(machine.ended()).toStrictEqual([]);
  });

  it("is ended where its loop has stopped between two rounds", () => {
    // Arrange
    const machine = machineInMemory(1, ALL_FOR_ONE);
    const its = opened(machine, 1, {});
    its.suiteStarting(asks({ ...OPEN }));
    its.waitsForPerson();
    machine.seconds.stops(pidOf(1));

    // Act
    const tidied = opened(machine, 2, {}).tidyAbandoned();

    // Assert
    expect(tidied.map(({ suite }) => suite.package)).toStrictEqual(["site"]);
  });
});
