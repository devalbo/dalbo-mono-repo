import { describe, expect, it } from "vitest";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { startSlice } from "../../../src/commands/sliceStart.ts";
import type { FactId } from "../../../src/facts/schema.ts";
import type { Row } from "../../helpers/memoryStore.ts";
import type { DalboFacts } from "../../../src/facts/schema.ts";
import { asked, IN_REPO, WRITE } from "../../helpers/sliceCommands.ts";
import { plainError } from "../../helpers/plainError.ts";
import { start, starting } from "../../helpers/sliceStarting.ts";

/**
 * A start refused partway through its facts (cl-rp1's finding 3 on slice-002a): they're one write,
 * all or none in each store (slice-003a1, Design 3, V7), so a store refusing the second keeps none
 * of them, and it's run again. Evolu refusing what SQLite took, in the pair, is the one start
 * written in part until slice-003a1's step 4: copying completes it, and the plan's text is given.
 */

const PLAN_LINE =
  "slice-001's plan isn't written, nor git's commands printed: its text is on stdout (this on stderr); save it as docs/dalbo/plans/slice-001-plan-the-start.md";

/** slice-001 added, then started on `fake`; its refusal, with what it gives on stdout. */
const refusedStart = async (fake: ReturnType<typeof starting>) => {
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
  const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());
  expect(fake.startsAsked).toEqual([]);
  return result.success ? null : { ...plainError(result.error), output: result.error.output };
};

/** The types of the facts a store's rows hold, sorted. */
const typesIn = (rows: ReadonlyMap<FactId, Row<DalboFacts>>): readonly string[] =>
  [...rows.values()].map(({ fact }) => fact.type).toSorted();

/** Nothing written, so run it again; the pair names the store, a store alone gives its own words. */
const nothingWritten = (why: string) => ({
  code: "STORE_WRITE_FAILED",
  message: `${why}\nthey weren't written: run it again`,
  output: undefined,
});

describe("slice start, a store refusing its second fact, keeps none of them", () => {
  it("SQLite in the pair: none in either store, run it again, and it finishes (cl-rp1's A)", async () => {
    const fake = starting({ failAtFact: 2, failTimes: 1 });
    expect(await refusedStart(fake)).toEqual(nothingWritten("sqlite didn't take them (disk full)"));
    expect(typesIn(fake.rows.sqlite)).toEqual(["slice"]);
    expect(typesIn(fake.rows.evolu)).toEqual(["slice"]);
    // The advice followed (the Gherkin guide's rule 11): the disk freed, the same start, run again.
    const again = await startSlice(fake.ctx, IN_REPO, WRITE, start());
    expect(again.success).toBe(true);
    expect(fake.startsAsked).toHaveLength(1);
  });

  it("SQLite alone: none of them, run it again", async () => {
    const fake = starting({ failAtFact: 2, store: "sqlite" });
    expect(await refusedStart(fake)).toEqual(nothingWritten("disk full"));
    expect(typesIn(fake.rows.sqlite)).toEqual(["slice"]);
  });

  it("Evolu alone: none of them, run it again", async () => {
    const fake = starting({ failAtFact: 2, failing: "evolu", store: "evolu" });
    expect(await refusedStart(fake)).toEqual(nothingWritten("disk full"));
    expect(typesIn(fake.rows.evolu)).toEqual(["slice"]);
  });
});

describe("slice start, Evolu refusing what SQLite took, in the pair (until step 4)", () => {
  it("SQLite holds them all, Evolu none: copying completes them, the plan's text given", async () => {
    const fake = starting({ failAtFact: 2, failing: "evolu" });
    const refusal = await refusedStart(fake);
    expect(refusal?.message).toBe(
      `evolu didn't take them (disk full)\nsqlite took them, so copying them to evolu completes the write: pnpm dalbo facts copy --author devalbo\n${PLAN_LINE}`,
    );
    expect(refusal?.output).toMatch(/^# slice-001: /u);
    expect(typesIn(fake.rows.sqlite)).toEqual(["slice", "sliceStarted", "sliceUpdate"]);
    expect(typesIn(fake.rows.evolu)).toEqual(["slice"]);
  });
});
