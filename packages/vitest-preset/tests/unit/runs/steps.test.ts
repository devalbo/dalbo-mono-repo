import { describe, expect, it } from "vitest";
import { z } from "zod";
import { devCheckTypeSchema } from "#src/daily/checkList.contract.ts";
import { checkCommandSchema, checksOf } from "dalbo-vitest-preset";
import { runWordSchema } from "#src/runs/checkRun.ts";
import { askedIn, startOf } from "#src/runs/checksAsked.ts";
import { OFFERS } from "#src/runs/steps.ts";

/** What the repo's checks can be asked for, and what's started for it (slice-003a4, Designs 1 and 6). */

/** The checks of the change itself. */
const OF_THE_CHANGE = [
  devCheckTypeSchema.parse("lists-held"),
  devCheckTypeSchema.parse("commit-messages"),
];
const wordSchema = z.array(runWordSchema);
type Typed = z.input<typeof wordSchema>;
const asked = (...typed: Typed) => askedIn(wordSchema.parse(typed));
/** The words started for what was typed, after `checkRun.ts`; the refusal where there's one. */
const started = (...typed: Typed) => {
  const read = asked(...typed);
  return read.is === "runs" ? startOf(read, "/bin").slice(2) : read;
};

describe("a step's checks", () => {
  it.each([
    { before: "next-edit", cache: "allowed", starts: ["quick", "--", "node", "/bin/quick.ts"] },
    {
      before: "review",
      cache: "allowed",
      starts: ["check", "--", "node", "/bin/check.ts", "check"],
    },
    {
      before: "main",
      cache: "none",
      starts: ["check:all", "--", "node", "/bin/check.ts", "check:all"],
    },
    { before: "next-day", cache: "none", starts: ["daily", "--", "node", "/bin/daily.ts"] },
  ])("before $before are the root's own command's, all of them", ({ before, cache, starts }) => {
    // Act
    const read = asked("--before", before);

    // Assert
    expect(read).toMatchObject({ is: "runs", run: { leavesOut: [], cache } });
    expect(started("--before", before)).toStrictEqual(starts);
  });

  it("are the next edit's where no step is typed", () => {
    // Act, Assert
    expect(asked()).toStrictEqual(asked("--before", "next-edit"));
  });
});

describe("what a step's program is started with", () => {
  it("have each word handed on, and the file to tell in", () => {
    // Act
    const words = started(
      "--before",
      "main",
      "--reviewing",
      "source-code",
      "--reviewing",
      "test-suite",
      "--cached",
      "--stop-at-first-failure",
      "--told-in",
      "/told",
    );

    // Assert
    expect(words).toStrictEqual([
      "check:all",
      "--",
      "node",
      "/bin/check.ts",
      "check:all",
      "--stop-at-first-failure",
      "--cached",
      "--reviewing",
      "source-code",
      "--reviewing",
      "test-suite",
      "--told-in",
      "/told",
    ]);
  });
});

describe("a step's checks, in part", () => {
  it("are those of what's under review, and each of the rest is said to be left out", () => {
    // Act
    const read = asked("--before", "next-day", "--reviewing", "running-program");
    const part = asked("--before", "review", "--reviewing", "change-itself");

    // Assert
    const others = checksOf(checkCommandSchema.parse("check")).filter(
      (check) => !OF_THE_CHANGE.includes(check),
    );
    expect(read).toMatchObject({ run: { leavesOut: [] } });
    expect(part).toMatchObject({ run: { runs: OF_THE_CHANGE, leavesOut: others } });
  });

  it("are no pass of main's where it takes what passed from the cache", () => {
    // Act, Assert
    expect(asked("--before", "main", "--cached")).toMatchObject({
      run: { cache: "not-for-this-step" },
    });
  });
});

describe("what can be asked for", () => {
  it("is each step, the first where none's typed, and every word of the list", () => {
    // Act, Assert
    expect(asked("--offers")).toStrictEqual({ is: "offers" });
    expect(OFFERS).toMatchObject({
      before: ["next-edit", "review", "main", "next-day"],
      unlessTyped: "next-edit",
      places: [],
    });
    expect(OFFERS.reviewing).toContain("source-code");
    expect(OFFERS.checks).toContain("stress");
  });

  it.each([
    { typed: ["--before", "lunch"], why: "expected one of" },
    { typed: ["--reviewing", "lunch"], why: "expected one of" },
    { typed: ["--oops"], why: "Unknown option '--oops'" },
    { typed: ["dalbo"], why: "Unexpected argument 'dalbo'" },
    {
      typed: ["--before", "review", "--cached"],
      why: "this step takes what passed from the cache already",
    },
    { typed: ["--before", "next-day", "--cached"], why: "this step runs everything afresh" },
    { typed: ["--stop-at-first-failure"], why: "is for --before review and main" },
    {
      typed: ["--before", "next-day", "--reviewing", "whole-repo"],
      why: "--before next-day has no check of whole-repo",
    },
  ])("isn't $typed", ({ typed, why }) => {
    // Act
    const refusal = started(...typed);

    // Assert
    expect(refusal).toHaveProperty("is", "refused");
    expect(JSON.stringify(refusal)).toContain(why);
  });
});
