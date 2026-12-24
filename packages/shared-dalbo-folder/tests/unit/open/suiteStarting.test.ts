import { describe, expect, it } from "vitest";
import type { Workers } from "#src/machine.contract.ts";
import { suiteStarted } from "#src/open/suiteStarting.ts";
import {
  type SuiteStarting,
  suiteStartingSchema,
  type Wait,
} from "#src/sharedDalboFolder.contract.ts";
import type { RunAndSuites, Suite } from "#src/sharedRecord.contract.ts";
import {
  type MachineInMemory,
  machineInMemory,
  processOn,
} from "#tests/helpers/machineInMemory.ts";
import { having, runOf, upTo } from "#tests/helpers/rows.ts";

/** A suite that starts, on a computer in memory (slice-031h2, Design 2), after cl-rp1's cases 14 to 18, 21 and 40 to 47. */

const ME = 501;
const OTHER = 77;

const asking = (given: Partial<SuiteStarting> = {}): SuiteStarting =>
  suiteStartingSchema.parse({
    package: "dalbo",
    tests: "unit",
    run: null,
    workspace: "dalbo-mono-repo",
    workspaceMost: null,
    typed: 0,
    watching: 0,
    usualSeconds: null,
    most: 13,
    least: 4,
    patienceMs: 0,
    ...given,
  });

/** Another's suite there already, by itself, with the first `many` workers, telling of its progress each second. */
const another = (machine: MachineInMemory, many: Workers, given: Partial<Suite> = {}) => {
  const all = having(runOf({ pid: OTHER }), upTo(many), { pid: OTHER, ...given });
  const [its] = all.suites;
  if (its === undefined) throw new Error("a run with no suite");
  machine.record.apply({ run: all.run, ...its, ended: [] }, machine.life.now());
  machine.life.holds(its.suite.id, OTHER, true);
  return its.suite.id;
};
const suitesOf = (running: readonly RunAndSuites[]) =>
  running.flatMap(({ suites }) => suites.map(({ suite }) => suite));

describe("a suite that starts", () => {
  it("has all it could use on a quiet computer, and is a run by itself", () => {
    // Arrange
    const machine = machineInMemory();

    // Act
    const { workers, suite } = suiteStarted(processOn(machine, ME), asking());

    // Assert
    expect(workers).toEqual(upTo(13));
    expect(machine.record.runs.get(suite.run)).toMatchObject({ command: "vitest", pid: ME });
    expect(machine.life.living().map(({ id }) => id)).toEqual([suite.id]);
  });

  it("is in the run it's given where that's going", () => {
    // Arrange
    const machine = machineInMemory();
    const run = runOf();
    machine.record.apply({ run, ended: [] }, machine.life.now());
    machine.life.holds(run.id, run.pid, true);

    // Act
    const { suite } = suiteStarted(processOn(machine, ME), asking({ run: run.id }));

    // Assert
    expect(suite.run).toBe(run.id);
    expect(machine.record.runs.size).toBe(1);
  });

  it("is a run by itself where the one it's given has ended", () => {
    // Arrange
    const machine = machineInMemory();
    const run = runOf();
    machine.record.apply({ run, ended: [] }, machine.life.now());

    // Act
    const { suite } = suiteStarted(processOn(machine, ME), asking({ run: run.id }));

    // Assert
    expect(suite.run).not.toBe(run.id);
    expect(machine.record.runs.get(run.id)?.endedAt).not.toBeNull();
  });
});

describe("a suite that waits", () => {
  it("is in the record with no workers, and starts as there's room", () => {
    // Arrange
    const machine = machineInMemory();
    const other = another(machine, 13);
    const seen: Suite[] = [];
    machine.life.at(5, () => {
      seen.push(...suitesOf(machine.record.running()));
    });
    machine.life.at(10, () => {
      machine.life.goes(other);
    });

    // Act
    const { workers } = suiteStarted(processOn(machine, ME), asking());

    // Assert
    expect(seen.at(-1)).toMatchObject({ pid: ME, startedAt: null, had: null });
    expect(workers).toEqual(upTo(13));
    expect(machine.life.seconds()).toBe(10);
  });
});

describe("a suite that waits long", () => {
  it("waits for its most as long as it's patient, and then has what there is", () => {
    // Arrange
    const machine = machineInMemory();
    another(machine, 8);

    // Act
    const { workers } = suiteStarted(processOn(machine, ME), asking({ patienceMs: 30_000 }));

    // Assert
    expect(workers).toEqual([9, 10, 11, 12, 13]);
    expect(machine.life.seconds()).toBe(30);
  });

  it.each<readonly [Wait, Wait]>([
    [59, 0],
    [60, 1],
    [185, 3],
  ])("after %i seconds has said who it waits for %i times", (seconds, times) => {
    // Arrange
    const machine = machineInMemory();
    const other = another(machine, 13);
    machine.life.at(seconds, () => {
      machine.life.goes(other);
    });

    // Act
    suiteStarted(processOn(machine, ME), asking());

    // Assert
    expect(machine.lines()).toEqual(
      Array.from({ length: times }, () => "waits for 4 workers, with 2 running"),
    );
  });
});

describe("a suite that waits behind one that's working", () => {
  it("ends nobody that tells of its progress, however long it waits", () => {
    // Arrange
    const machine = machineInMemory();
    const other = another(machine, 13);
    machine.life.at(600, () => {
      machine.life.goes(other);
    });

    // Act
    suiteStarted(processOn(machine, ME), asking());

    // Assert
    expect(machine.ended()).toEqual([]);
    expect(machine.record.suites.get(other)?.ended).toBe("gone");
  });
});

describe("a suite that waits behind one that's stopped", () => {
  it.each(["with the record free", "stopped inside a change"])(
    "ends it at the 120th look, and then has its workers: %s",
    (how) => {
      // Arrange
      const machine = machineInMemory();
      const other = another(machine, 13);
      machine.life.stops(other);
      if (how !== "with the record free") machine.stopsInChange(other);

      // Act
      const { workers } = suiteStarted(processOn(machine, ME), asking());

      // Assert
      expect(machine.ended()).toEqual([other]);
      expect(machine.life.seconds()).toBe(120);
      expect(workers).toEqual(upTo(13));
      expect(machine.record.suites.get(other)?.ended).toBe("abandoned");
    },
  );
});

describe("a suite that waits behind others that wait", () => {
  it("has only what leaves each of them its least", () => {
    // Arrange
    const machine = machineInMemory();
    another(machine, 4);
    for (const asked of [90, 80]) {
      const waiting = having(runOf({ pid: asked }), [], { pid: asked, startedAt: null, had: null });
      for (const { suite } of waiting.suites) {
        const ahead = { ...suite, asked: asked - 79 };
        machine.record.apply({ run: waiting.run, suite: ahead, ended: [] }, machine.life.now());
        machine.life.holds(suite.id, asked, true);
      }
    }
    for (const run of upTo(20).map(() => runOf())) {
      machine.record.apply({ run, ended: [] }, machine.life.now());
    }

    // Act
    const { workers } = suiteStarted(processOn(machine, ME), asking({ least: 1 }));

    // Assert
    expect(workers).toEqual([5]);
  });
});

describe("a suite that could never start", () => {
  it("is refused, with both numbers and whose run is left open, and is out of the queue", () => {
    // Arrange
    const machine = machineInMemory();
    another(machine, 1, { watching: 1 });

    // Act
    const starting = () =>
      suiteStarted(processOn(machine, ME), asking({ typed: 1, least: 13, workspaceMost: 13 }));

    // Assert
    expect(starting).toThrow(
      "dalbo:unit needs 13 workers and can never have them: this computer has 13, and dalbo-mono-repo has 13 of them; left open, till somebody closes it: cl-rv1's check in /repo (process 77)",
    );
    expect(suitesOf(machine.record.running()).map(({ pid }) => pid)).toEqual([OTHER]);
    expect([...machine.record.suites.values()].at(-1)?.ended).toBe("refused");
  });

  it("is refused where the one worker there is is left open, by nobody named", () => {
    // Arrange
    const machine = machineInMemory(1);
    const run = runOf({ who: null });
    for (const row of having(run, [1], { watching: 1, pid: run.pid }).suites) {
      machine.record.apply({ run, ...row, ended: [] }, machine.life.now());
      machine.life.holds(row.suite.id, run.pid, true);
    }

    // Act
    const starting = () => suiteStarted(processOn(machine, ME), asking());

    // Assert
    expect(starting).toThrow("till somebody closes it: somebody's check in /repo");
  });
});

describe("a suite refused in a run that's going", () => {
  it("leaves that run going", () => {
    // Arrange
    const machine = machineInMemory(4);
    const run = runOf();
    machine.record.apply({ run, ended: [] }, machine.life.now());
    machine.life.holds(run.id, run.pid, true);

    // Act
    const starting = () =>
      suiteStarted(processOn(machine, ME), asking({ run: run.id, typed: 1, least: 5 }));

    // Assert
    expect(starting).toThrow(
      "dalbo:unit needs 5 workers and can never have them: this computer has 3",
    );
    expect(machine.record.running()).toEqual([{ run, suites: [] }]);
  });
});
