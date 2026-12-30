import { describe, expect, it } from "vitest";
import { partedNow } from "#src/decide/checksNow.ts";
import type { LivingId, RunAndSuites } from "#src/sharedRecord.contract.ts";
import { having, runOf } from "#shared-test/rows.ts";

/** Who's there and who has gone, by the record read twice with the locks between (slice-046f1, Design 2). */

const RUN = runOf({});
const ONE = having(RUN, [1, 2], {});
const OTHER = having(RUN, [3], {});
const BOTH: RunAndSuites = { run: RUN, suites: [...ONE.suites, ...OTHER.suites] };
const idsOf = ({ suites }: RunAndSuites): readonly LivingId[] =>
  suites.map(({ suite }) => suite.id);
const partedAfter = (
  before: RunAndSuites,
  held: readonly LivingId[],
  after: readonly RunAndSuites[],
) => partedNow({ before: [before], held: new Set(held), after });
const parted = (before: RunAndSuites, held: readonly LivingId[]) =>
  partedAfter(before, held, [before]);

describe("a check that's there", () => {
  it("is there with each suite that is", () => {
    // Act, Assert
    expect(parted(BOTH, [RUN.id, ...idsOf(BOTH)])).toStrictEqual({ there: [BOTH], gone: [] });
  });

  it("is there with no suite yet, and none of it has gone", () => {
    // Arrange
    const alone = { run: RUN, suites: [] };

    // Act, Assert
    expect(parted(alone, [RUN.id])).toStrictEqual({ there: [alone], gone: [] });
  });

  it("is there by its suite alone, whose one lock is for both", () => {
    // Act, Assert
    expect(parted(ONE, idsOf(ONE))).toStrictEqual({ there: [ONE], gone: [] });
  });

  it("is in both lists where one of its suites has gone", () => {
    // Act, Assert
    expect(parted(BOTH, [RUN.id, ...idsOf(ONE)])).toStrictEqual({ there: [ONE], gone: [OTHER] });
  });

  it("is there with no suite where its only one has gone", () => {
    // Act, Assert
    expect(parted(ONE, [RUN.id])).toStrictEqual({ there: [{ run: RUN, suites: [] }], gone: [ONE] });
  });
});

describe("a check nobody holds", () => {
  it("has gone where the record has it open still", () => {
    // Act, Assert
    expect(parted(BOTH, [])).toStrictEqual({ there: [], gone: [BOTH] });
  });

  it("is in neither list where it ended well as its lock was looked at", () => {
    // Act, Assert
    expect(partedAfter(BOTH, [], [])).toStrictEqual({ there: [], gone: [] });
  });

  it("isn't said to have lost a suite that ended well as its lock was looked at", () => {
    // Act, Assert
    expect(partedAfter(BOTH, [RUN.id, ...idsOf(ONE)], [ONE])).toStrictEqual({
      there: [ONE],
      gone: [],
    });
  });
});
