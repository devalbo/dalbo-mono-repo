import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { type DurationMs, durationMsSchema, isKnown } from "dalbo-facts";
import { LOCK_MEASURES } from "#src/recording/usage/lockTimings.contract.ts";
import { bothLockTimes, gatheredLockTimes } from "#src/recording/usage/lockTimes.ts";
import { takenLocks, waitUnseen } from "dalbo-facts/shared-test";

/** A run's waits and holds, gathered (slice-033a). */

const ms = (n: z.input<typeof durationMsSchema>): DurationMs => durationMsSchema.parse(n);

/** What each of three holds waited, and how long it held. */
const WAITED_HELD: readonly (readonly [waited: DurationMs, held: DurationMs])[] = [
  [ms(3), ms(40)],
  [ms(0), ms(61)],
  [ms(20), ms(7)],
];

describe("a run's lock times, gathered", () => {
  it("adds the waits up and keeps the longest hold (case 11)", () => {
    // Arrange
    const { times, take } = gatheredLockTimes();
    for (const [waited, held] of WAITED_HELD) {
      times.waited(waitUnseen("folder", waited));
      times.held("folder", held);
    }

    // Act, Assert
    expect(take()).toStrictEqual([
      { measureName: "folder-lock-waited", measuredValue: 23, measureUnit: "ms" },
      { measureName: "folder-lock-longest-hold", measuredValue: 61, measureUnit: "ms" },
    ]);
  });

  it("gives a lock refused its wait and its count, no hold, and the other lock its own (case 18)", () => {
    // Arrange
    const { times, take } = gatheredLockTimes();
    times.waited(waitUnseen("folder", ms(12_000)));
    times.held("folder", ms(10_000));
    times.waited(waitUnseen("sqlite", ms(10_000)));
    times.refused("sqlite");

    // Act, Assert
    expect(take()).toStrictEqual([
      { measureName: "folder-lock-waited", measuredValue: 12_000, measureUnit: "ms" },
      { measureName: "folder-lock-longest-hold", measuredValue: 10_000, measureUnit: "ms" },
      { measureName: "sqlite-lock-waited", measuredValue: 10_000, measureUnit: "ms" },
      { measureName: "sqlite-lock-refused", measuredValue: 1, measureUnit: "count" },
    ]);
  });
});

describe("a run's locks refused, counted", () => {
  it("counts each refusal, and is emptied by the asking, so the next run has its own", () => {
    // Arrange
    const { times, take } = gatheredLockTimes();
    times.refused("folder");
    times.refused("folder");

    // Act, Assert
    expect(take()).toStrictEqual([
      { measureName: "folder-lock-refused", measuredValue: 2, measureUnit: "count" },
    ]);
    expect(take()).toStrictEqual([]);

    // Arrange
    times.held("sqlite", ms(0));

    // Act, Assert
    expect(take()).toStrictEqual([
      { measureName: "sqlite-lock-longest-hold", measuredValue: 0, measureUnit: "ms" },
    ]);
  });
});

describe("the names a run's measures have", () => {
  it("are dalbo's own, taken whatever a repo's list says", () => {
    // Arrange
    const names = Object.values(LOCK_MEASURES).flatMap((each) => Object.values(each));

    // Assert
    expect(names).toHaveLength(9);

    // Act, Assert
    expect(names.map((name) => isKnown(name, [], "measures"))).toStrictEqual(names.map(() => true));
    expect(isKnown("folder-lock-waited", [], "labels")).toBe(false);
    expect(isKnown("slices-list", [], "measures")).toBe(false);
  });
});

describe("two told as one", () => {
  it("tells each the same, in the same order", () => {
    // Arrange
    const [one, other] = [takenLocks(), takenLocks()];
    const both = bothLockTimes(one.times, other.times);

    // Act
    both.waited(waitUnseen("folder", ms(5)));
    both.refused("folder");
    both.held("sqlite", ms(7));

    // Assert
    expect(one.told).toStrictEqual([
      { what: "waited", lock: "folder", ms: 5 },
      { what: "refused", lock: "folder", ms: null },
      { what: "held", lock: "sqlite", ms: 7 },
    ]);
    expect(other.told).toStrictEqual(one.told);
  });
});

describe("DALBO_TIMINGS' lines for the locks", () => {
  it("add each up under its own label, with its count; a refusal has none", () => {
    // Arrange
    const { lockTimes, timings } = timingOn(() => 0);
    lockTimes.waited(waitUnseen("folder", ms(5)));
    lockTimes.waited(waitUnseen("folder", ms(6)));
    lockTimes.held("folder", ms(7));
    lockTimes.waited(waitUnseen("sqlite", ms(8)));
    lockTimes.held("sqlite", ms(9));
    lockTimes.refused("sqlite");

    // Act, Assert
    expect(timings.report()?.split("\n").slice(1)).toStrictEqual([
      "  folder lock wait ×2  11.0",
      "  folder lock held  7.0",
      "  sqlite lock wait  8.0",
      "  sqlite lock held  9.0",
    ]);
  });
});
