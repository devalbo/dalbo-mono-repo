import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { copyFacts } from "#src/commands/copying/factsCopy.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import type { FactId, DalboFacts } from "dalbo-facts";
import { type Row, sliceAddedFact } from "dalbo-facts/shared-test";
import { seedBoth } from "#tests/helpers/fakeContext.ts";
import { asked, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { dataOf, errorOf, plainError } from "#tests/helpers/plainError.ts";
import { start, starting } from "#tests/helpers/sliceStarting.ts";

/**
 * A start refused partway through its facts (cl-rp1's finding 3 on slice-002a): they're one write,
 * all or none in each store (slice-003a1, Design 3, V7), so a store refusing the second keeps none
 * of them, and it's run again; in the pair, Evolu refusing undoes SQLite's write, held open for it.
 * The one start written in part: SQLite's COMMIT failing after Evolu stored, which copying
 * completes, the plan's text given.
 */

const PLAN_PATH = "docs/dalbo/plans/slice-001-plan-the-start.md";

const PLAN_LINE =
  "slice-001's plan isn't written to docs/dalbo/plans/slice-001-plan-the-start.md, nor git's commands printed: once they're copied, run this slice start again, which writes it and gives them (its text is on stdout, this on stderr)";

/** slice-001 added, then started on `fake`; its refusal, with what it gives on stdout. */
const refusedStart = async (fake: ReturnType<typeof starting>) => {
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
  const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());
  expect(fake.startsAsked).toStrictEqual([]);
  return result.success ? null : { ...plainError(result.error), output: result.error.output };
};

/** The types of the facts a store's rows hold, sorted. */
const typesIn = (rows: ReadonlyMap<FactId, Row<DalboFacts>>) =>
  [...rows.values()].map(({ fact }) => fact.type).toSorted();

/** Nothing written, so run it again; the pair names the store, a store alone gives its own words. */
const nothingWritten = (why: ShownWords) => ({
  code: "STORE_WRITE_FAILED",
  message: `${why}\nthey weren't written: run it again`,
  output: undefined,
});

describe("slice start, a store refusing its second fact, keeps none of them", () => {
  it("SQLite in the pair: none in either store, run it again, and it finishes (cl-rp1's A)", async () => {
    // Arrange
    const fake = starting({ failAtFact: 2, failTimes: 1 });

    // Act, Assert
    const refusal = await refusedStart(fake);
    expect(refusal).toStrictEqual(
      nothingWritten(shownWords("sqlite didn't take them (disk full)")),
    );
    expect([typesIn(fake.rows.sqlite), typesIn(fake.rows.evolu)]).toStrictEqual([
      ["sliceAdded"],
      ["sliceAdded"],
    ]);

    // Act
    // The advice followed (the Gherkin guide's rule 11): the disk freed, the same start, run again.
    const again = await startSlice(fake.ctx, IN_REPO, WRITE, start());

    // Assert
    expect(again.success).toBe(true);
    expect(fake.startsAsked).toHaveLength(1);
  });

  it("SQLite alone: none of them, run it again", async () => {
    // Arrange
    const fake = starting({ failAtFact: 2, store: "sqlite" });

    // Act, Assert
    const refusal = await refusedStart(fake);
    expect(refusal).toStrictEqual(nothingWritten(shownWords("disk full")));
    expect(typesIn(fake.rows.sqlite)).toStrictEqual(["sliceAdded"]);
  });

  it("Evolu alone: none of them, run it again", async () => {
    // Arrange
    const fake = starting({ failAtFact: 2, failing: "evolu", store: "evolu" });

    // Act, Assert
    const refusal = await refusedStart(fake);
    expect(refusal).toStrictEqual(nothingWritten(shownWords("disk full")));
    expect(typesIn(fake.rows.evolu)).toStrictEqual(["sliceAdded"]);
  });
});

describe("slice start, Evolu refusing in the pair, under the hold (slice-003a1, V10)", () => {
  it("SQLite's write undone: none in either store, run it again", async () => {
    // Arrange
    const fake = starting({ failAtFact: 2, failing: "evolu" });

    // Act, Assert
    const refusal = await refusedStart(fake);
    expect(refusal).toStrictEqual(nothingWritten(shownWords("evolu didn't take them (disk full)")));
    expect(typesIn(fake.rows.sqlite)).toStrictEqual(["sliceAdded"]);
    expect(typesIn(fake.rows.evolu)).toStrictEqual(["sliceAdded"]);
  });
});

describe("slice start, SQLite's COMMIT failing after Evolu stored (the pair's one gap)", () => {
  it("Evolu holds them, SQLite none: copying completes them, the plan's text given", async () => {
    // Arrange
    const fake = starting({ failingCommit: true });
    seedBoth(fake.rows, sliceAddedFact(), null);

    // Act
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());

    // Assert
    expect([fake.startsAsked, plainError(errorOf(result)).message]).toStrictEqual([
      [],
      `sqlite didn't take them (disk full)\nevolu took them, so copying them to sqlite completes the write: pnpm dalbo facts copy --author devalbo\n${PLAN_LINE}`,
    ]);
    expect(errorOf(result).output).toMatch(/^# slice-001: /u);
    expect([typesIn(fake.rows.sqlite), typesIn(fake.rows.evolu)]).toStrictEqual([
      ["sliceAdded"],
      ["sliceAdded", "sliceStartedOnBranch", "sliceStateSet"],
    ]);
  });
});

describe("slice start, SQLite's COMMIT failing once, then finished as advised", () => {
  it("finishes as the advice says: copied, then the same start run again (rule 11)", async () => {
    // Arrange
    const fake = starting({ failingCommit: true, failTimes: 1 });
    seedBoth(fake.rows, sliceAddedFact(), null);

    // Act
    const stopped = await startSlice(fake.ctx, IN_REPO, WRITE, start());
    const copied = await copyFacts(fake.ctx, IN_REPO, WRITE);

    // Assert
    expect([stopped.success, copied.success]).toStrictEqual([false, true]);
    expect(typesIn(fake.rows.sqlite)).toStrictEqual([
      "sliceAdded",
      "sliceStartedOnBranch",
      "sliceStateSet",
    ]);

    // Act
    const again = await startSlice(fake.ctx, IN_REPO, WRITE, start());

    // Assert
    expect({ signed: dataOf(again).signed, asked: fake.startsAsked }).toMatchObject({
      signed: [{ written: false }, { written: false }],
      asked: [{ plan: { path: PLAN_PATH }, made: false }],
    });
    expect(fake.files.get(`/repo/${PLAN_PATH}`)).toMatch(/^# slice-001: /u);
  });
});
