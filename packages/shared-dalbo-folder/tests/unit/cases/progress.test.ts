import { describe, expect, it } from "vitest";
import {
  asks,
  CHECK,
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

/** cl-rp1's cases 33, 55, 57 and 59 to 61 of slice-031h2, those marked M: how far a suite has got, and what's kept of it. */

/** A suite that's started, by itself, on a computer of its own. */
const started = (more: Parameters<typeof asks>[0]) => {
  const machine = machineInMemory(14, ALL_FOR_ONE);
  const its = opened(machine, 1, {});
  its.suiteStarting(asks(more));
  return { machine, its };
};

/** The record as the first process has it, and the second of each change that says which test file a worker is on. */
const fileWrites = (machine: MachineInMemory) => {
  const { record } = processOn(machine, pidOf(1));
  const seconds: ReturnType<typeof machine.life.seconds>[] = [];
  const atOnce: typeof record.atOnce = (work) =>
    record.atOnce((now) => {
      const done = work(now);
      if ((done.changes.doing ?? []).length > 0) seconds.push(machine.life.seconds());
      return done;
    });
  return { record: { ...record, atOnce }, wrote: () => seconds };
};

describe("55: no part done", () => {
  it("fails in two minutes, nobody waiting, and names the tests it was on", () => {
    // Arrange
    const { machine, its } = started({});
    its.progressed(progress(1, "tests/unit/slow.test.ts"));
    machine.seconds.pass(119);

    // Act
    const goesOn = () => {
      machine.seconds.pass(2);
    };

    // Assert
    expect(goesOn).toThrow("tests/unit/slow.test.ts");
  });

  it("doesn't, where a part is done each time before that", () => {
    // Arrange
    const { machine, its } = started({});
    const parts = [1, 2, 3, 4, 5];

    // Act
    const goesOn = () => {
      for (const done of parts) {
        its.progressed(progress(done));
        machine.seconds.pass(115);
      }
    };

    // Assert
    expect(goesOn).not.toThrow();
  });
});

describe("57: a run left open whose test hangs", () => {
  it.each([
    ["in a round", 1],
    ["first in its round, no part done since", 0],
  ])("fails too: %s", (_what, done) => {
    // Arrange
    const { machine, its } = started(OPEN);
    its.waitsForPerson();
    machine.seconds.pass(600);
    its.progressed(progress(done, "tests/unit/hangs.test.ts"));

    // Act
    const goesOn = () => {
      machine.seconds.pass(121);
    };

    // Assert
    expect(goesOn).toThrow("tests/unit/hangs.test.ts");
  });
});

describe("59: waiting for a person", () => {
  it("is a throw from a suite nobody has open", () => {
    // Arrange
    const { its } = started({});

    // Act
    const waits = () => {
      its.waitsForPerson();
    };

    // Assert
    expect(waits).toThrow("isn't open for anybody to come back to");
  });
});

describe("60 and 61: told of as it goes", () => {
  it("comes back at once with the record busy, and keeps its suite alive all the same", () => {
    // Arrange
    const { machine, its } = started({ most: 4 });
    machine.seconds.pass(30);
    const stopped = opened(machine, 2, {});
    stopped.suiteStarting(asks(OPEN));
    machine.stopsInChange(suiteOf(machine, "site").id);

    // Act
    its.progressed(progress(1));

    // Assert
    const { id } = suiteOf(machine, "dalbo");
    expect(machine.life.living().find((each) => each.id === id)?.keptAt).toBe(machine.life.now());
    expect(machine.life.seconds()).toBe(30);
  });

  it("writes the test file it's on once a second at the most", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const { record, wrote } = fileWrites(machine);
    const its = opened(machine, 1, { record });
    its.suiteStarting(asks({}));

    // Act
    for (const second of [1, 2, 3]) {
      for (const part of [1, 2, 3, 4])
        its.progressed(progress(second * part, `tests/unit/a${part}.test.ts`));
      machine.seconds.pass(1);
    }

    // Assert
    const seconds = wrote();
    expect(seconds.length).toBeGreaterThan(0);
    expect(new Set(seconds).size).toBe(seconds.length);
  });
});

describe("33: what has ended", () => {
  it("is still there, with when and how, and the run with its command's exit code", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const command = opened(machine, 1, {});
    const run = command.checkRunStarting(CHECK);
    opened(machine, 2, {}).suiteStarting(asks({ run }));
    machine.seconds.pass(5);
    machine.seconds.ends(pidOf(2));

    // Act
    command.checkRunEnding(3);

    // Assert
    const at = machine.life.now();
    expect(suiteOf(machine, "dalbo")).toMatchObject({ ended: "finished", endedAt: at });
    expect(machine.record.runs.get(run)).toMatchObject({ exitCode: 3, endedAt: at });
  });
});
