import { poolWorkspaceSchema } from "dalbo-shared-dalbo-folder";
import { describe, expect, it, vi } from "vitest";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { Living } from "#src/sharedDalboFolder.contract.ts";
import { suiteStarted } from "#src/open/suiteStarting.ts";
import { another, asking, ME } from "#tests/helpers/asking.ts";
import { CHECK } from "#tests/helpers/cases/processes.ts";
import { machineInMemory, processOn, ALL_FOR_ONE } from "#tests/helpers/inMemory/machine.ts";
import { having, runOf, upTo } from "#shared-test/rows.ts";

/** What slice-057d's review found that no test held, by faults put in on purpose: who gets workers, and who's alive. */

describe("a suite that waits", () => {
  it("says it's alive at each look, so nobody else that waits ends it", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const other = another(machine, 13, {});
    const kept: Living["keptAt"][] = [];
    machine.life.at(119, () => {
      const mine = machine.life.living().filter(({ pid }) => pid === ME);
      kept.push(...mine.map(({ keptAt }) => keptAt));
    });
    machine.life.at(130, () => {
      machine.life.goes(other);
    });
    const needs = processOn(machine, ME);
    const began = needs.now();

    // Act
    suiteStarted(needs, asking({}));

    // Assert
    expect(kept.map((at) => Date.parse(at) - Date.parse(began))).toStrictEqual([118_000]);
  });

  it("takes away what the dead left as it starts", () => {
    // Arrange
    const needs = processOn(machineInMemory(14, ALL_FOR_ONE), ME);
    const clearDead = vi.fn<typeof needs.life.clearDead>();

    // Act
    suiteStarted({ ...needs, life: { ...needs.life, clearDead } }, asking({}));

    // Assert
    expect(clearDead).toHaveBeenCalledTimes(1);
  });
});

describe("a suite that waits with others", () => {
  it("leaves another project's what the first of them needs, and not the last", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const workspace = poolWorkspaceSchema.parse("bfg-mono-repo");
    const both = [
      { asked: 1, least: 3 },
      { asked: 2, least: 5 },
    ];
    for (const { asked, least } of both) {
      const its = { pid: asked, asked, least, workspaceMost: 5, startedAt: null, had: null };
      const { run, suites } = having(runOf({ pid: asked, workspace }), [], its);
      for (const { suite } of suites) {
        machine.record.apply({ run, suite, ended: [] }, machine.life.now());
        machine.life.holds(suite.id, asked, true);
      }
    }

    // Act
    const { workers } = suiteStarted(processOn(machine, ME), asking({ least: 1 }));

    // Assert
    expect(workers).toStrictEqual(upTo(10));
  });

  it("says one it ended was abandoned, though the record was busy long after", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const other = another(machine, 13, {});
    const third = another(machine, 0, { startedAt: null, had: null });
    machine.life.stops(other);
    machine.life.at(100, () => {
      machine.stopsInChange(third);
    });

    // Act
    suiteStarted(processOn(machine, ME), asking({}));

    // Assert
    expect(machine.ended()).toStrictEqual([other, third]);
    expect(machine.record.suites.get(other)?.ended).toBe("abandoned");
  });
});

describe("a run and its suite in one process", () => {
  it("have the view's second counted once", () => {
    // Arrange
    const needs = processOn(machineInMemory(14, ALL_FOR_ONE), ME);
    const eachSecond = vi.fn<typeof needs.eachSecond>(needs.eachSecond);
    const shared = openSharedDalboFolder({ ...needs, eachSecond });
    const run = shared.checkRunStarting(CHECK);

    // Act
    shared.suiteStarting(asking({ run }));

    // Assert
    expect(eachSecond).toHaveBeenCalledTimes(3);
  });
});
