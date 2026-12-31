import { describe, expect, it } from "vitest";
import { SETTINGS_UNSET } from "#src/decide/workersInAll.ts";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { another, ME } from "#tests/helpers/asking.ts";
import { LONG, longOneWaits } from "#tests/helpers/inMemory/longOne.ts";
import { smallOnesCome } from "#tests/helpers/inMemory/smallOnes.ts";
import { machineInMemory, processOn } from "#tests/helpers/inMemory/machine.ts";

/** The case of 2026-12-28, played (slice-031h4): 6 of 13 workers held for long, the whole scenarios asking, and small suites all the time. */

const thatDay = () => {
  const machine = machineInMemory(14, SETTINGS_UNSET);
  another(machine, 6, {});
  smallOnesCome(machine, 1200);
  return machine;
};
/** A record where a suite's least stays what it was as it began, as before this. */
const leastLeft = ({ record }: SharedFolderNeeds): Partial<SharedFolderNeeds> => ({
  record: {
    ...record,
    atOnce: (work) =>
      record.atOnce((now) => {
        const { changes, answer } = work(now);
        const { needs: _needs, suite, ...rest } = changes;
        const its = suite === undefined ? {} : { suite: { ...suite, least: LONG.least } };
        return { changes: { ...rest, ...its }, answer };
      }),
  },
});

describe("a long suite with small ones coming all the time", () => {
  it("starts at 3 minutes with 7, all that aren't held", () => {
    // Arrange
    const machine = thatDay();

    // Act
    const { had, at } = longOneWaits(machine, {});

    // Assert
    expect({ had, at }).toStrictEqual({ had: 7, at: 180 });
  });

  it("would wait out its patience if its row kept saying its least", () => {
    // Arrange
    const machine = thatDay();

    // Act
    const { at } = longOneWaits(machine, leastLeft(processOn(machine, ME)));

    // Assert
    expect(at).toBe(1097);
  });
});
