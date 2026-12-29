import { checkCommandSchema, checksOf } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { checkedPackageSchema, devCheckPlacesSchema } from "#src/daily/devCheck.contract.ts";
import { changedIn } from "#src/quick/changed.ts";
import { changedPathSchema, fileTextSchema, taskSchema } from "#src/quick/quick.contract.ts";
import { coverageSeen, tasksRan } from "#src/quick/ran.ts";
import { tasksToRun, testsLeftOut } from "#src/quick/tasks.ts";

/** What a quick run is given: git's words, moon's report, and which tasks there are (slice-031g). */

type Words = z.input<typeof fileTextSchema>;
const text = (words: Words) => fileTextSchema.parse(words);
const zeros = (...words: readonly Words[]) => text(words.map((word) => `${word}\0`).join(""));

describe("what git says changed", () => {
  const DIFF = text(
    [
      "diff --git a/a.ts b/a.ts",
      "--- a/a.ts",
      "+++ b/a.ts",
      "@@ -3 +3 @@ words",
      "-old",
      "+++ b/not-a-heading.ts",
      "@@ -9,0 +10,2 @@",
      "+x",
      "+y",
      "@@ -20,2 +22,0 @@",
      "-x",
      "-y",
      "diff --git a/b.ts b/b.ts",
      "--- a/b.ts",
      "+++ b/b.ts",
      "@@ -1,1 +0,0 @@",
      "-x",
      "diff --git a/c.ts b/c.ts",
      "--- a/c.ts",
      "+++ /dev/null",
      "@@ -1,2 +0,0 @@",
      "-x",
      "-y",
    ].join("\n"),
  );

  it("is each file and its lines, those beside a hunk that only takes away", () => {
    // Act, Assert
    expect(changedIn(zeros("M", "a.ts", "M", "b.ts"), text(""), DIFF)).toStrictEqual([
      { path: "a.ts", lines: [3, 10, 11, 22, 23] },
      { path: "b.ts", lines: [1, 1] },
    ]);
  });

  it("is all of one that's new or can't be read by line, and none of one that's gone", () => {
    // Act, Assert
    expect(
      changedIn(zeros("A", "a.ts", "D", "c.ts", "M", "d.png"), zeros("e.ts"), DIFF),
    ).toStrictEqual([
      { path: "a.ts", lines: "all" },
      { path: "c.ts", lines: "deleted" },
      { path: "d.png", lines: "all" },
      { path: "e.ts", lines: "all" },
    ]);
    expect(changedIn(text(""), text(""), text(""))).toStrictEqual([]);
  });
});

const action = (
  label: "a:lint" | "b:lint" | "c:lint",
  status: "passed" | "cached" | "aborted",
) => ({
  label: `RunTask(${label})`,
  status,
  duration: { secs: 1, nanos: 500_000_000 },
});

describe("moon's report", () => {
  it("has how each that was asked for ended, and one it hasn't was never started", () => {
    // Arrange
    const actions = [
      action("a:lint", "passed"),
      action("b:lint", "cached"),
      action("c:lint", "aborted"),
      { label: "RunTask(d:lint)", status: "skipped" },
    ];
    const asked = ["a", "b", "c", "d", "e"].map((name) => taskSchema.parse(`${name}:lint`));

    // Act, Assert
    expect(tasksRan({ actions }, asked).map(({ how, took }) => [how, took])).toStrictEqual([
      ["passed", 1.5],
      ["cached", 1.5],
      ["failed", 1.5],
      ["skipped", 0],
      ["not-started", 0],
    ]);
  });
});

describe("the tasks", () => {
  const places = devCheckPlacesSchema.parse({
    lint: ["brands", "dalbo"],
    sizes: ["root"],
    coverage: ["brands"],
    property: ["dalbo"],
    scenarios: ["dalbo"],
    "quick-unit": ["brands", "dalbo"],
    "scenarios-quick": ["dalbo"],
  });

  it("run are check's own that aren't tests, wherever each is, and the quick ones", () => {
    // Act, Assert
    const checks = checksOf(checkCommandSchema.parse("quick"));
    expect(tasksToRun(places, [checkedPackageSchema.parse("brands")], checks)).toStrictEqual([
      "brands:contract",
      "brands:lint",
      "dalbo:lint",
      "root:sizes",
      "brands:quick-unit",
      "dalbo:quick-unit",
      "dalbo:scenarios-quick",
    ]);
  });

  it("left out are check's tests, so a kind added to it is said (QUICK-05)", () => {
    // Act, Assert
    expect(testsLeftOut(places)).toStrictEqual(["dalbo:property", "dalbo:scenarios"]);
  });
});

/** A file's four measures, `short` of them covered less than all. */
const measured = (total: 0 | 1000, short = 0) => {
  const whole = { total, covered: total };
  return {
    lines: whole,
    functions: whole,
    statements: whole,
    branches: { ...whole, covered: whole.covered - short },
  };
};

const seen = (...summaries: Parameters<typeof coverageSeen>[0]) =>
  coverageSeen(summaries, changedPathSchema.parse("/repo"));

describe("what the unit tests that ran cover", () => {
  it("is the lowest of the four measures over every package, never rounded up, each short file named", () => {
    // Arrange
    const facts = { total: measured(0), "/repo/packages/facts/src/a.ts": measured(1000) };
    const json = {
      total: measured(0),
      "/repo/packages/store-json/src/b.ts": measured(1000, 1),
      "/repo/packages/store-json/src/c.ts": measured(0),
    };

    // Act, Assert
    expect(seen(facts, json)).toStrictEqual({
      percent: 99.9,
      shortIn: ["packages/store-json/src/b.ts"],
    });
    expect(seen(facts)).toStrictEqual({ percent: 100, shortIn: [] });
  });

  it("is nothing where none ran to its end", () => {
    // Act, Assert
    expect(seen()).toBeNull();
  });
});
