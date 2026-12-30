import { shownWords } from "dalbo-brands";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import { suiteStarted } from "#src/open/suiteStarting.ts";
import { another, asking, ME } from "#tests/helpers/asking.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
import { progress } from "#tests/helpers/cases/processes.ts";
import { machineInMemory, processOn, ALL_FOR_ONE } from "#tests/helpers/inMemory/machine.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/** What slice-057d's review found that no test held of what a suite tells, by faults put in on purpose. */

describe("a suite that waited", () => {
  it("asked after the change before it, and started when it had its workers", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const other = another(machine, 13, {});
    machine.life.at(5, () => {
      machine.life.goes(other);
    });
    const [before, began] = [machine.record.change(), machine.life.now()];

    // Act
    const { suite } = suiteStarted(processOn(machine, ME), asking({}));

    // Assert
    expect(suite).toMatchObject({
      asked: before + 1,
      askedAt: began,
      startedAt: machine.life.now(),
    });
    expect(machine.life.seconds()).toBe(5);
  });
});

describe("the file a worker is on", () => {
  it("is said since it began, as its suite tells of more, and since nothing where there's none", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const shared = openSharedDalboFolder(processOn(machine, ME));
    shared.suiteStarting(asking({ most: 2, least: 1 }));
    const began = machine.life.now();
    shared.progressed(progress(0, "tests/a.test.ts"));
    machine.seconds.pass(5);

    // Act
    shared.progressed(progress(1, "tests/a.test.ts"));

    // Assert
    const had = machine.record.running().flatMap(({ suites }) => suites);
    expect(had.map(({ workers }) => workers.map(({ doingSince }) => doingSince))).toStrictEqual([
      [began, null],
    ]);
  });
});

describe("this process", () => {
  it("counts a second as a second, and says whose its lines are", () => {
    // Arrange
    const every = vi.spyOn(globalThis, "setInterval");
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    onTestFinished(() => {
      every.mockRestore();
      write.mockRestore();
    });
    const needs = needsOnNode({ home: aHome(), checked: CHECKED });
    const tick = vi.fn<() => void>();

    // Act
    needs.eachSecond(tick);
    needs.say.line(shownWords("it waits"));

    // Assert
    expect(every).toHaveBeenCalledWith(tick, 1000);
    expect(write).toHaveBeenCalledWith("dalbo workers: it waits\n");
  });
});
