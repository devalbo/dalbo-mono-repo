import { describe, expect, it } from "vitest";
import { changedIn } from "../../../src/quick/changed.ts";
import { ownerIn, quickInputsSchema } from "../../../src/quick/owner.ts";
import {
  changedPathSchema,
  fileTextSchema,
  packageNameSchema,
  quickRunSchema,
  taskSchema,
} from "../../../src/quick/quick.contract.ts";
import { tasksRan } from "../../../src/quick/ran.ts";
import { reachWith } from "../../../src/quick/reach.ts";
import { packageChanges, quickRunKeptSchema } from "../../../src/quick/runs.ts";
import { quickSaid } from "../../../src/quick/said.ts";
import { spansIn } from "../../../src/quick/spans.ts";
import { taggedInSchema, testFileTextSchema } from "../../../src/tags/tags.contract.ts";

/** What a planted fault got past slice-031g's other cases by, each held here (cl-rv1's review). */

const said = (over: object) =>
  quickSaid(
    quickRunSchema.parse({
      changes: [],
      tasks: [],
      unitTests: 0,
      scenarios: 0,
      edited: [],
      notLookedAt: [],
      noTestFor: [],
      coverage: null,
      notRun: [],
      took: 1,
      ...over,
    }),
    [],
  );
const task = (name: unknown, how: unknown) => ({ task: name, how, took: 1 });

describe("the unit tests of what uses a change", () => {
  const changes = [{ package: "dalbo-facts", what: "internals-only", usedBy: ["dalbo"] }];
  const NOT_RUN = "not run: unit tests of dalbo, which uses dalbo-facts";

  it.each([
    ["from the cache", task("dalbo:quick-unit", "cached")],
    ["skipped", task("dalbo:quick-unit", "skipped")],
    ["the user's lint alone", task("dalbo:lint", "passed")],
  ])("weren't run now: %s", (_what, ran) => {
    // Act, Assert
    expect(said({ changes, tasks: [ran] }).lines).toContain(NOT_RUN);
  });

  it("were, where one failed", () => {
    // Act
    const { lines } = said({ changes, tasks: [task("dalbo:quick-unit", "failed")] });

    // Assert
    expect(lines).not.toContain(NOT_RUN);
  });
});

describe("a quick run's words", () => {
  const DOCUMENTS = "nothing here to test: documents alone";

  it("aren't of documents alone where a file couldn't be placed, or a test was edited", () => {
    // Arrange
    const edited = [{ is: "feature", path: "docs/dalbo/features/a.feature" }];

    // Act, Assert
    expect(said({ notLookedAt: ["pnpm-lock.yaml"] }).lines).not.toContain(DOCUMENTS);
    expect(said({ edited }).lines).not.toContain(DOCUMENTS);
    expect(said({}).lines).toContain(DOCUMENTS);
  });

  it("count each scenario of an edited feature", () => {
    // Arrange
    const edited = [{ is: "scenarios", path: "docs/dalbo/features/a.feature", at: [3, 9] }];

    // Act, Assert
    expect(said({ edited }).lines.join("\n")).toContain("0 scenarios, 2 edited");
  });

  it("keep a kind's count, where one package's is known and another's isn't", () => {
    // Arrange
    const notRun = [
      { task: "a:property", tests: 4 },
      { task: "b:property", tests: null },
    ];

    // Act, Assert
    expect(said({ notRun }).lines).toContain("not run: 4 property");
  });

  it("exit 2 where one was skipped and none failed", () => {
    // Act, Assert
    expect(said({ tasks: [task("a:lint", "skipped")] }).exit).toBe(2);
  });
});

describe("a package's contract", () => {
  const name = packageNameSchema.parse("dalbo-facts");
  const kept = (sums: object) =>
    quickRunKeptSchema.parse({
      at: "2026-12-24T00:00:00.000Z",
      packages: [name],
      right: true,
      took: 1,
      load: 1,
      cached: [],
      sums,
    });
  const whatOf = (now: object, ...before: readonly object[]) =>
    packageChanges([name], {
      usedBy: () => [],
      now: kept(now).sums,
      runs: before.map((sums) => kept(sums)),
    })[0]?.what;

  it("has changed where there's none, and there was none", () => {
    // Act, Assert
    expect(whatOf({}, {})).toBe("contract");
  });

  it("is held to the last right run's, not the first's", () => {
    // Act, Assert
    expect(whatOf({ [name]: "one" }, { [name]: "one" }, { [name]: "two" })).toBe("contract");
  });
});

describe("where a file is", () => {
  it("is a document as a README.md alone, not as code in a folder named README", () => {
    // Arrange
    const reachOf = reachWith(() => false);

    // Act, Assert
    expect(reachOf(changedPathSchema.parse("tools/README/a.ts"))).toBe("not-looked-at");
  });

  it("is its own package's, not that of one whose name begins the same", () => {
    // Arrange
    const reading = { "quick-unit": { inputGlobs: { "packages/*/src/**/*": {} } } };
    const { tasks } = quickInputsSchema.parse({ tasks: { store: reading, "store-json": reading } });
    const at = changedPathSchema.parse("packages/store-json/src/a.ts");

    // Act, Assert
    expect(ownerIn(tasks)(at)).toBe("store-json");
  });

  it("has its lines, though there's a space in its name, which git ends with a tab", () => {
    // Arrange
    const diff = [
      "diff --git a/a b.ts b/a b.ts",
      "--- a/a b.ts\t",
      "+++ b/a b.ts\t",
      "@@ -3 +3 @@",
    ];
    const text = fileTextSchema.parse(diff.join("\n"));
    const status = fileTextSchema.parse("M\0a b.ts\0");

    // Act, Assert
    expect(changedIn(status, fileTextSchema.parse(""), text)).toEqual([
      { path: "a b.ts", lines: [3] },
    ]);
  });
});

const node = (on: unknown, line: unknown, tags: object, under: readonly unknown[]) => ({
  file: "docs/dalbo/features/a.feature",
  line,
  on,
  tags: Object.entries(tags).map(([tag, at]: readonly unknown[]) => ({ tag, line: at })),
  under,
});

describe("what isn't to run, or didn't", () => {
  it("is each scenario of a Rule that's blocked", () => {
    // Arrange
    const tagged = [
      node("feature", 1, {}, []),
      node("rule", 3, { "blocked-by:slice-002e": 2 }, [1]),
      node("scenario", 4, {}, [1, 3]),
    ];
    const text = testFileTextSchema.parse(
      "Feature: a\n@blocked-by:slice-002e\nRule: r\nScenario: s",
    );

    // Act
    const spans = spansIn(text, taggedInSchema.parse({ is: "read", notRead: [], tagged }));

    // Assert
    expect(spans.filter(({ is }) => is === "scenario").map(({ runs }) => runs)).toEqual([false]);
  });

  it("counts a pass from a shared cache as from the cache", () => {
    // Arrange
    const actions = [{ label: "RunTask(a:lint)", status: "cached-from-remote" }];

    // Act
    const [ran] = tasksRan({ actions }, [taskSchema.parse("a:lint")]);

    // Assert
    expect(ran?.how).toBe("cached");
  });
});
