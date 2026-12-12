import { describe, expect, it } from "vitest";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { startSlice } from "../../../src/commands/sliceStart.ts";
import { asked, id, IN_REPO, set, WRITE } from "../../helpers/sliceCommands.ts";
import { plainError } from "../../helpers/plainError.ts";
import { start, starting } from "../../helpers/sliceStarting.ts";

/**
 * A start whose facts are written in part (cl-rp1's finding 3 on slice-002a): it says what was
 * written and what wasn't, gives its plan's text, and doesn't say to run it again; finishing it is
 * backlog item 56.
 */

const PLAN_LINE =
  "slice-001's plan isn't written, nor git's commands printed: its text is on stdout (this on stderr); save it as docs/dalbo/plans/slice-001-plan-the-start.md";
const ID8 = /[\w-]{8}/u.source;

/** Words as a pattern matching themselves. */
const exactly = (words: string): string =>
  words.replaceAll(/[\\^$.*+?()[\]{}|/]/gu, String.raw`\$&`);

/** slice-001 added, then started on `fake`; its refusal, with what it gives on stdout. */
const partly = async (fake: ReturnType<typeof starting>) => {
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
  const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());
  expect(fake.startsAsked).toEqual([]);
  return result.success ? null : { ...plainError(result.error), output: result.error.output };
};

describe("slice start, its facts written in part", () => {
  it("SQLite refusing its second fact: the first said written to both, the plan's text given", async () => {
    const refusal = await partly(starting({ failAfter: 2 }));
    expect(refusal?.code).toBe("STORE_WRITE_FAILED");
    expect(refusal?.message).toMatch(
      new RegExp(
        `^sqlite didn't take them \\(disk full\\)\nwritten: sliceStarted ${ID8} to sqlite and evolu; not written: sliceUpdate ${ID8}\nrunning it again won't finish it: a part-written write is backlog item 56\n${exactly(PLAN_LINE)}$`,
        "u",
      ),
    );
    expect(refusal?.output).toMatch(/^# slice-001: /u);
  });

  it("Evolu refusing its first: that fact said written to SQLite alone", async () => {
    const refusal = await partly(starting({ failing: "evolu", failAfter: 1 }));
    expect(refusal?.message).toMatch(
      new RegExp(
        `written: sliceStarted ${ID8} to sqlite alone; not written: sliceUpdate ${ID8}\n`,
        "u",
      ),
    );
  });

  it("one store alone refusing its second: the first said written to that store", async () => {
    const refusal = await partly(starting({ failAfter: 2, store: "sqlite" }));
    expect(refusal?.message).toMatch(new RegExp(`written: sliceStarted ${ID8} to sqlite; `, "u"));
  });

  it("one fact, planned already, Evolu refusing it: copying completes the fact, the plan given", async () => {
    const fake = starting({ failing: "evolu", failAfter: 2 });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "planned" }));
    const result = await startSlice(fake.ctx, IN_REPO, WRITE, start());
    expect(result.success ? null : plainError(result.error).message).toMatch(
      new RegExp(
        `copying them to evolu completes the write: pnpm dalbo facts copy --author devalbo\n${exactly(PLAN_LINE)}$`,
        "u",
      ),
    );
  });
});

describe("slice start, nothing of it written", () => {
  it("SQLite refusing its first: nothing written, so run it again, and it finishes (cl-rp1's A)", async () => {
    const fake = starting({ failAfter: 1, failTimes: 1 });
    const refusal = await partly(fake);
    expect(refusal).toEqual({
      code: "STORE_WRITE_FAILED",
      message: "sqlite didn't take them (disk full)\nthey weren't written: run it again",
      output: undefined,
    });
    // The advice followed (the Gherkin guide's rule 11): the disk freed, the same start, run again.
    const again = await startSlice(fake.ctx, IN_REPO, WRITE, start());
    expect(again.success).toBe(true);
    expect(fake.startsAsked).toHaveLength(1);
  });
});
