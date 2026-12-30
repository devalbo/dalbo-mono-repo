import { type DeepReadonly, shownWords } from "dalbo-brands";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { disagreements } from "#src/counts/approved.ts";
import { count, type CountSaid, type Over, resultWith } from "#tests/helpers/results.ts";

/** Each checker's result beside its approved list, agreeing and not (src/counts/approved.ts; slice-023h, Design 12). */

const PACKAGES = [{ folder: filePathSchema.parse("packages/one"), name: shownWords("dalbo-one") }];
const LISTS = [
  {
    checker: "naked-types",
    list: { rows: [{ file: "packages/one/src/a.ts", most: 3 }] },
    counts: [
      count("string", "packages/one/src/a.ts", 2, true),
      count("number", "packages/one/src/a.ts", 1, true),
    ],
    says: "packages/one/src/a.ts: 4 counted, and naked-types.approved.json has 3",
  },
  {
    checker: "starts-git",
    list: { rows: [{ file: "packages/one/src/a.ts", most: 3 }] },
    counts: [
      count("name", "packages/one/src/a.ts", 2, true),
      count("key", "packages/one/src/a.ts", 1, true),
    ],
    says: "packages/one/src/a.ts: 4 counted, and starts-git.approved.json has 3",
  },
  {
    checker: "subject-uses",
    list: { rows: [{ subject: "ground", uses: "stores", most: 2 }] },
    counts: [
      count("ground uses stores", "packages/dalbo/src/a.ts", 1, true),
      count("ground uses stores", "packages/dalbo/src/b.ts", 1, true),
    ],
    says: "ground uses stores: 3 counted, and subject-uses.approved.json has 2",
  },
  {
    checker: "code-smells",
    list: {
      rows: [
        { package: "packages/one", part: "src", smell: "let", most: 3 },
        { package: ".", part: "src", smell: "let", most: 1 },
      ],
    },
    counts: [
      count("let", "packages/one/bin/a.ts", 1, true),
      count("let", "packages/one/src/b.ts", 2, true),
      count("let", "oxlint.config.ts", 1, true),
    ],
    says: "packages/one src: let: 4 counted, and code-smells.approved.json has 3",
  },
  {
    checker: "lint-counts",
    list: { rows: [{ package: "packages/one", part: "tests", rule: "vitest/no-hooks", most: 2 }] },
    counts: [
      count("vitest/no-hooks", "packages/one/tests/a.test.ts", 2, true),
      // One a smell counts already has no row.
      count("closed-sets/no-unexplained-as-const", "packages/one/src/a.ts", 4, false),
    ],
    says: "packages/one tests: vitest/no-hooks: 3 counted, and lint-counts.approved.json has 2",
  },
  {
    checker: "folder-sizes",
    list: { rows: [{ folder: "packages/one/src", most: 14 }] },
    counts: [count("entries", "packages/one/src", 14, true)],
    says: "packages/one/src: 15 counted, and folder-sizes.approved.json has 14",
  },
  {
    checker: "limits-approved",
    list: { rows: [{ package: "dalbo-one", limit: "fileLines", most: 400 }] },
    counts: [count("fileLines", "packages/one", 400, true)],
    says: "dalbo-one's fileLines: 401 counted, and limits.approved.json has 400",
  },
  {
    checker: "switched-off-checks",
    list: {
      rows: [
        { file: "a.ts", kind: "lint-rule-hidden", rule: "no-var", most: 1 },
        { file: "a.ts", kind: "type-error-hidden", comment: "@ts-expect-error", most: 1 },
        { file: "a.ts", kind: "coverage-hidden", hides: "next", most: 1 },
        { file: "a.ts", kind: "format-hidden", tool: "oxfmt", most: 1 },
      ],
    },
    counts: [
      count("lint-rule-hidden no-var", "a.ts", 1, true),
      count("type-error-hidden @ts-expect-error", "a.ts", 1, true),
      count("coverage-hidden next", "a.ts", 1, true),
      count("format-hidden oxfmt", "a.ts", 1, true),
      // A count its list leaves out is no disagreement.
      count("@ts-expect-error in tests", "tests/a.ts", 11, false),
    ],
    says: "a.ts: lint-rule-hidden no-var: 2 counted, and switched-off-checks.approved.json has 1",
  },
];

/** Those whose rows let by a thing, and have no count. */
const BY_THING = [
  {
    checker: "coverage-exclusions-approved",
    list: { rows: [{ package: "dalbo-one", file: "src/a.ts" }] },
    counts: [count("left-out", "packages/one/src/a.ts", 1, true)],
    name: "dalbo-one's src/a.ts",
    file: "coverage-exclusions.approved.json",
  },
  {
    checker: "config-by-convention",
    list: {
      rows: [
        { kind: "tsconfig", folder: "packages/one", part: "strict" },
        { kind: "task", folder: "packages/one", task: "lint" },
      ],
    },
    counts: [
      count("tsconfig/strict", "packages/one", 1, true),
      count("task/lint", "packages/one", 1, true),
    ],
    name: "packages/one: tsconfig/strict",
    file: "config-conventions.approved.json",
  },
  {
    checker: "secrets-scan",
    list: [{ file: "a.md", sha256: "a".repeat(64), approved: "devalbo: a test" }],
    // Two places alike, under one row.
    counts: [count("a login", "a.md", 2, true)],
    name: "a.md",
    file: "secrets-scan-allowed.approved.json",
  },
];

/** One more of the first thing counted. */
const oneMore = (counts: readonly CountSaid[]) =>
  counts.map((each, at) => (at === 0 ? { ...each, many: each.many + 1 } : each));
const against = (
  over: Over,
  list: DeepReadonly<(typeof LISTS)[number]["list"] | (typeof BY_THING)[number]["list"]> | null,
) =>
  disagreements(
    resultWith(over),
    () => (list === null ? null : fileTextSchema.parse(JSON.stringify(list))),
    PACKAGES,
  );

describe("a result beside a list whose rows are counts", () => {
  it.each(LISTS)("agrees where $checker's add up to each row", ({ checker, list, counts }) => {
    // Act
    const wrong = against({ checker, counts }, list);

    // Assert
    expect(wrong).toStrictEqual([]);
  });

  it.each(LISTS)("names $checker's row and both sides", ({ checker, list, counts, says }) => {
    // Act
    const wrong = against({ checker, counts: oneMore(counts) }, list);

    // Assert
    expect(wrong).toStrictEqual([says]);
  });
});

describe("a result beside a list whose rows let by a thing", () => {
  it.each(BY_THING)("agrees where each of $checker's has a row", ({ checker, list, counts }) => {
    // Act
    const wrong = against({ checker, counts }, list);

    // Assert
    expect(wrong).toStrictEqual([]);
  });

  it.each(BY_THING)(
    "names a row of $checker's that finds nothing",
    ({ checker, list, counts, name, file }) => {
      // Act
      const wrong = against({ checker, counts: counts.slice(1) }, list);

      // Assert
      expect(wrong).toStrictEqual([`${name}: 0 counted, and ${file} has 1`]);
    },
  );

  it.each(BY_THING)("names what $checker found with no list there", ({ checker, counts, file }) => {
    // Act
    const wrong = against({ checker, counts }, null);

    // Assert
    expect(wrong).toHaveLength(counts.length);
    expect(wrong[0]).toContain(`counted, and no row in ${file}`);
  });
});

describe("a count that's in no package", () => {
  it("is said to be the root's", () => {
    // Act
    const wrong = against(
      { checker: "limits-approved", counts: [count("fileLines", "gone", 400, true)] },
      null,
    );

    // Assert
    expect(wrong).toStrictEqual([".'s fileLines: 400 counted, and no row in limits.approved.json"]);
  });
});

describe("a checker with no list", () => {
  it("has nothing to disagree with", () => {
    // Act
    const wrong = against({ counts: [count("eslint/max-params", "packages/one", 4, false)] }, null);

    // Assert
    expect(wrong).toStrictEqual([]);
  });

  it("is refused where what it counts needs approval, so a new one's list can't go unread", () => {
    // Act
    const wrong = against({ counts: [count("new", "packages/one", 4, true)] }, null);

    // Assert
    expect(wrong).toStrictEqual([
      "new in packages/one needs approval, and no list of lint-dailies's is known here",
    ]);
  });
});
