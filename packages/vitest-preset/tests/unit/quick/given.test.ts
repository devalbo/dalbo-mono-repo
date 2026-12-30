import { checkCommandSchema, checksOf } from "dalbo-vitest-preset";
import { filePathSchema } from "dalbo-facts";
import { lineNumberSchema } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import { checkedPackageSchema, devCheckPlacesSchema } from "#src/daily/devCheck.contract.ts";
import { changedFiles } from "#src/quick/changed.ts";
import { changedPathSchema, taskSchema } from "#src/quick/quick.contract.ts";
import { coverageSeen, tasksRan } from "#src/quick/ran.ts";
import { tasksToRun, testsLeftOut } from "#src/quick/tasks.ts";

/** What a quick run is given: what has changed, moon's report, and which tasks there are (slice-031g). */

describe("what version control says has changed", () => {
  it("is what quick goes by, a file that's gone said as deleted", () => {
    // Arrange
    const a = filePathSchema.parse("a.ts");
    const b = filePathSchema.parse("b.ts");
    const c = filePathSchema.parse("c.ts");
    const lines = [3, 10].map((line) => lineNumberSchema.parse(line));

    // Act
    const files = changedFiles([
      { path: a, lines },
      { path: b, lines: "all" },
      { path: c, lines: "gone" },
    ]);

    // Assert
    expect(files).toStrictEqual([
      { path: "a.ts", lines: [3, 10] },
      { path: "b.ts", lines: "all" },
      { path: "c.ts", lines: "deleted" },
    ]);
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

/** How many lines ran, as a coverage summary has it. */
type Covered = Parameters<typeof coverageSeen>[0][number]["total"]["lines"]["covered"];

/** A file's four measures, `short` of them covered less than all. */
const measured = (total: 0 | 1000, short: Covered) => {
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
    const facts = { total: measured(0, 0), "/repo/packages/facts/src/a.ts": measured(1000, 0) };
    const json = {
      total: measured(0, 0),
      "/repo/packages/store-json/src/b.ts": measured(1000, 1),
      "/repo/packages/store-json/src/c.ts": measured(0, 0),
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
