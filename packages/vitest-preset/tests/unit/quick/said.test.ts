import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  type QuickRun,
  quickRunSchema,
  secondsSchema,
  type taskRanSchema,
} from "#src/quick/quick.contract.ts";
import { quickSaid } from "#src/quick/said.ts";

/** QUICK-04 and 05 (slice-031g): what a quick run says, each of the contract's texts whole, and its exit. */

type Run = z.input<typeof quickRunSchema>;
type Over = Readonly<Partial<Run>>;
type Task = z.input<typeof taskRanSchema>;
const task = (name: Task["task"], how: Task["how"]): Task => ({
  task: name,
  how,
  took: 1,
});
const USERS = ["dalbo", "dalbo-store-json", "dalbo-store-sqlite", "dalbo-store-evolu"];
const FACTS: Run["changes"][number] = {
  package: "dalbo-facts",
  what: "internals-only",
  usedBy: USERS,
};
const runOf = (over: Over = {}): QuickRun =>
  quickRunSchema.parse({
    changes: [FACTS],
    tasks: [task("facts:quick-unit", "passed"), task("dalbo:quick-unit", "cached")],
    unitTests: 176,
    scenarios: 27,
    edited: [{ is: "scenarios", path: "docs/dalbo/features/slices.feature", at: [35] }],
    notLookedAt: [],
    noTestFor: [],
    coverage: null,
    notRun: [
      { task: "dalbo:scenarios", tests: 483 },
      { task: "dalbo:property", tests: null },
      { task: "dalbo:integration", tests: null },
      { task: "store-tests:integration", tests: null },
    ],
    took: 17.2,
    ...over,
  });
const said = (over?: Over, before: readonly z.input<typeof secondsSchema>[] = []) =>
  quickSaid(
    runOf(over),
    before.map((took) => secondsSchema.parse(took)),
  );

describe("a quick run, by what changed", () => {
  it("says what changed, what ran, and all it left out", () => {
    // Act, Assert
    expect(said({ tasks: [task("facts:quick-unit", "passed")] }, [15, 20, 17.4])).toStrictEqual({
      lines: [
        "quick: dalbo-facts, internals only since it last passed",
        "usually 15 to 20 s (last 3 runs)",
        "nothing failed in what ran, 17 s: 176 unit tests, 27 scenarios, 1 edited",
        "not run: unit tests of dalbo, dalbo-store-json, dalbo-store-sqlite and dalbo-store-evolu, which use dalbo-facts",
        "not run: 483 scenarios; property; integration",
        "pnpm check runs all of it",
      ],
      exit: 0,
    });
  });

  it("says a contract changed, and then leaves out no user of it", () => {
    // Act
    const { lines } = said({ changes: [{ ...FACTS, what: "contract" }] });

    // Assert
    expect(lines[0]).toBe("quick: dalbo-facts, its contract changed, so what uses it is tested");
    expect(lines.join("\n")).not.toContain("which use");
  });

  it("says one that nothing uses, and leaves out a user that ran for a change of its own", () => {
    // Act
    const { lines } = said({
      changes: [
        { ...FACTS, usedBy: ["dalbo", "dalbo-limits"] },
        { package: "dalbo", what: "internals-only", usedBy: [] },
      ],
      tasks: [
        task("dalbo:quick-unit", "passed"),
        task("facts:quick-unit", "passed"),
        task("facts:lint", "passed"),
      ],
    });

    // Assert
    expect(lines).toContain("quick: dalbo, which no other's unit tests use");
    expect(lines).toContain("not run: unit tests of dalbo-limits, which uses dalbo-facts");
  });
});

describe("a quick run, by what it usually takes", () => {
  it("says what usually it takes, by one run or by several the same", () => {
    // Act, Assert
    expect(said({}, [15]).lines).toContain("usually 15 s (last run)");
    expect(said({}, [15.1, 15.3]).lines).toContain("usually 15 s (last 2 runs)");
  });
});

describe("a quick run, by how it went", () => {
  it("names each that failed, and what wasn't run, and never says it passed", () => {
    // Act
    const { lines, exit } = said({
      tasks: [task("store-json:quick-unit", "failed"), task("dalbo:quick-unit", "skipped")],
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines).toContain("failed: store-json:quick-unit");
    expect(lines).toContain("not run, by what failed: dalbo:quick-unit");
    expect(lines).toContain("not run: 483 scenarios; property; integration");
    expect(lines.join("\n")).not.toContain("nothing failed");
  });

  it("exits 2 for one that couldn't be run", () => {
    // Act
    const { lines, exit } = said({ tasks: [task("facts:lint", "not-started")] });

    // Assert
    expect([exit, lines[1]]).toStrictEqual([2, "couldn't be run: facts:lint"]);
  });

  it("says what came from the cache, by name where they're few", () => {
    // Arrange
    const tasks = ["brands:lint", "root:format", "facts:contract", "a:typecheck", "b:typecheck"];
    const more = ["c:typecheck", "a:exclusions", "b:exclusions"];

    // Act
    const { lines } = said({ tasks: [...tasks, ...more].map((name) => task(name, "cached")) });

    // Assert
    expect(lines).toContain(
      "from the cache, not run now: lint of brands; format; typecheck of 3 packages; exclusions of a and b",
    );
  });
});

describe("a quick run, by what it can't say more of", () => {
  it("names what it can't place, code with no test, and what coverage is short in", () => {
    // Act
    const { lines } = said({
      notLookedAt: ["pnpm-lock.yaml", "moon.yml"],
      noTestFor: ["packages/limits/bin/x.ts"],
      coverage: { percent: 98.2, shortIn: ["jsonWrite.ts"] },
    });

    // Assert
    expect(lines).toContain("not looked at: pnpm-lock.yaml and moon.yml changed");
    expect(lines).toContain("no test found for packages/limits/bin/x.ts");
    expect(lines).toContain("coverage 98.2%, short in jsonWrite.ts");

    // Act, Assert
    expect(said({ coverage: { percent: 100, shortIn: [] } }).lines).toContain("coverage 100%");
  });

  it("says documents alone, and one test as one", () => {
    // Act
    const { lines, exit } = said({
      changes: [],
      edited: [],
      unitTests: 1,
      scenarios: 1,
      notRun: [],
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines.slice(0, 2)).toStrictEqual([
      "nothing here to test: documents alone",
      "nothing failed in what ran, 17 s: 1 unit test, 1 scenario",
    ]);
  });
});

describe("a quick run, by how it counts", () => {
  it("counts an edited file as one, and adds up one kind's tests", () => {
    // Arrange
    const file: Run["edited"][number] = {
      is: "file",
      kind: "property",
      path: "packages/dalbo/tests/property/a.test.ts",
    };
    const notRun = ["a:property", "b:property"].map((name) => ({ task: name, tests: 4 }));

    // Act
    const { lines } = said({ edited: [file, file], notRun });

    // Assert
    expect(lines.join("\n")).toContain("27 scenarios, 2 edited");
    expect(lines).toContain("not run: 8 property");
  });
});

describe("a contract that can't be told (slice-047g)", () => {
  it("is said with why, and what that has tested, and fails nothing", () => {
    // Act
    const { lines, exit } = said({
      changes: [{ ...FACTS, what: "contract" }],
      notTold: [{ package: "lint", why: "its entry throws as it loads: Error: no" }],
    });

    // Assert
    expect(lines).toContain(
      "lint's contract can't be told: its entry throws as it loads: Error: no; what uses it is tested at any change to it",
    );
    expect(exit).toBe(0);
  });
});
