import { describe, expect, it } from "vitest";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { Suite } from "#src/sharedRecord.contract.ts";
import { another, asking, ME, OTHER } from "#tests/helpers/asking.ts";
import { machineInMemory, processOn, ALL_FOR_ONE } from "#tests/helpers/inMemory/machine.ts";

/** What a suite says as it starts to wait, and when its start is in the view (slice-031h2, Designs 2 and 4). */

describe("a suite that waits for more than any other needs", () => {
  it.each<readonly [Suite["typed"], Suite["typed"]]>([
    [0, 0],
    [1, 1],
  ])("typed %i: says it holds the rest back %i times", (typed, times) => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    const first = another(machine, 13, {});
    machine.life.at(30, () => {
      machine.life.goes(first);
    });

    // Act
    openSharedDalboFolder(processOn(machine, ME)).suiteStarting(asking({ typed, least: 9 }));

    // Assert
    expect(machine.lines()).toHaveLength(times);
  });
});

describe("a suite that starts in the second another has written the view", () => {
  it("is in it once the second ends, and not before", () => {
    // Arrange
    const machine = machineInMemory(14, ALL_FOR_ONE);
    openSharedDalboFolder(processOn(machine, OTHER)).suiteStarting(asking({ most: 4 }));
    const mine = openSharedDalboFolder(processOn(machine, ME));
    mine.suiteStarting(asking({ most: 4 }));
    const before = mine.viewBesideRecord().inSync;

    // Act
    machine.seconds.pass(1);

    // Assert
    expect(before).toBe(false);
    expect(mine.viewBesideRecord().inSync).toBe(true);
  });
});
