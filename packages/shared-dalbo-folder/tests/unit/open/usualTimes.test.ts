import { describe, expect, it } from "vitest";
import { usualTimeSchema } from "#src/heaviest.contract.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import { asking, ME, OTHER } from "#tests/helpers/asking.ts";
import { machineInMemory, processOn } from "#tests/helpers/machineInMemory.ts";
import { runOf } from "#tests/helpers/rows.ts";

/** A suite's usual time, kept by one process and asked for by another (slice-031h1): cl-rp1's cases 10 and 13. */

const SCENARIOS = asking({ tests: usualTimeSchema.shape.tests.parse("scenarios") });

/** A computer with two processes, one of them with our scenarios started. */
const twoProcesses = () => {
  const machine = machineInMemory();
  const [ours, others] = [ME, OTHER].map((pid) => openSharedDalboFolder(processOn(machine, pid)));
  if (ours === undefined || others === undefined) throw new Error("two were asked for");
  ours.suiteStarting(SCENARIOS);
  return { machine, ours, others };
};

describe("a whole run that passed", () => {
  it("is every other process's to know, by its workspace, package and kind", () => {
    // Arrange
    const { ours, others } = twoProcesses();
    const before = others.usualSeconds(SCENARIOS);

    // Act
    ours.wholeRunTook(2306);

    // Assert
    expect([before, others.usualSeconds(SCENARIOS), others.usualSeconds(asking())]).toEqual([
      null,
      2306,
      null,
    ]);
  });

  it("is dropped where the record is busy, with nobody waited for and nothing thrown", () => {
    // Arrange
    const { machine, ours, others } = twoProcesses();
    ours.wholeRunTook(2306);
    machine.stopsInChange(runOf().id);
    const at = machine.life.now();

    // Act
    ours.wholeRunTook(9);

    // Assert
    expect([others.usualSeconds(SCENARIOS), machine.life.now()]).toEqual([2306, at]);
  });

  it("can't be told by a process with no suite", () => {
    // Arrange
    const shared = openSharedDalboFolder(processOn(machineInMemory(), ME));

    // Act
    const telling = () => {
      shared.wholeRunTook(1);
    };

    // Assert
    expect(telling).toThrow("no suite has started in this process");
  });
});
