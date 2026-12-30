import { describe, expect, it } from "vitest";
import {
  EXPECTED,
  FILE,
  FORMAT,
  found,
  foundIn,
  judged,
  listOf,
  NEXT,
  OTHER_RULE,
  row,
  RULE,
  RULE_OFF,
  SAME_RULE,
  SRC,
  TEST,
} from "./asked.ts";
import { switchedOffIn } from "#src/switchedOff/found.ts";
import { heldSourceSchema, type NeverAllowed } from "#src/switchedOff/switchedOff.contract.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** OFF-02 to OFF-04 (slice-040): what's found, against the list. */

const OTHER_FILE = "packages/a/src/b.ts";

describe("what's switched off, and not listed (OFF-02)", () => {
  it("passes with nothing found and nothing listed", () => {
    // Act, Assert
    expect(judged([], listOf(), [SRC, TEST], [SRC, TEST]).exit).toBe(0);
  });

  it.each([RULE, RULE_OFF, EXPECTED, NEXT, FORMAT])("fails, naming its file: $kind", (what) => {
    // Act
    const said = judged([found(what, SRC, 1)], listOf(), [SRC, TEST], [SRC, TEST]);

    // Assert
    expect(said.exit).toBe(1);
    expect(said.all).toContain(`${SRC}:1`);
  });

  it.each([
    ["another rule", RULE, row(OTHER_RULE, {})],
    ["the same rule by another of its names", RULE, row(SAME_RULE, {})],
    ["the same rule, of another kind", RULE, row(RULE_OFF, {})],
    ["another file", RULE, row(RULE, { file: OTHER_FILE })],
    ["another thing coverage can be told", NEXT, row(FILE, {})],
  ])("fails, its row for %s, and that row is said too", (_name, what, listed) => {
    // Act
    const said = judged(
      [found(what, SRC, 1)],
      listOf(listed),
      [SRC, TEST, OTHER_FILE],
      [SRC, TEST, OTHER_FILE],
    );

    // Assert
    expect(said.exit).toBe(1);
    expect(said.all).toContain(`${SRC}:1`);

    // Act, Assert
    expect(judged([], listOf(listed), [SRC, TEST, OTHER_FILE], [SRC, TEST, OTHER_FILE]).exit).toBe(
      1,
    );
  });

  it("names the rule, so it can be looked up", () => {
    // Act, Assert
    expect(judged([found(RULE, SRC, 1)], listOf(), [SRC, TEST], [SRC, TEST]).all).toContain(
      "typescript/no-explicit-any",
    );
  });
});

describe("what no row allows (OFF-02)", () => {
  it.each<readonly [what: NeverAllowed, file: Words]>([
    ["@ts-ignore", SRC],
    ["@ts-ignore", TEST],
    ["@ts-nocheck", SRC],
    ["@ts-nocheck", TEST],
    ["every-lint-rule", SRC],
    ["every-lint-rule", TEST],
  ])("fails: %s in %s", (what, file) => {
    // Act
    const said = judged([found(what, file, 1)], listOf(), [SRC, TEST], [SRC, TEST]);

    // Assert
    expect(said.exit).toBe(1);
    expect(said.all).toContain(`${file}:1`);
  });

  it.each([
    { kind: "type-error-hidden", comment: "@ts-ignore" },
    { kind: "type-error-hidden", comment: "@ts-nocheck" },
    { kind: "lint-rule-hidden" },
  ])("can't be listed: %o", (what) => {
    // Act, Assert
    expect(() => listOf(row(what, {}))).toThrow("rows");
  });
});

describe("`@ts-expect-error` in a test (OFF-02)", () => {
  it.each([TEST, "packages/a/shared-test/a.ts", "packages/a/tests/helpers/a.ts"])(
    "needs no row: %s",
    (file) => {
      // Act, Assert
      expect(judged([found(EXPECTED, file, 1)], listOf(), [file], [file]).exit).toBe(0);
    },
  );

  it.each([SRC, "packages/a/bin/a.ts", "packages/a/src/tests.ts", "packages/a/src/mytests/a.ts"])(
    "needs one anywhere else: %s",
    (file) => {
      // Act, Assert
      expect(judged([found(EXPECTED, file, 1)], listOf(), [file], [file]).exit).toBe(1);

      // Arrange
      const listed = listOf(row(EXPECTED, { file }));

      // Act, Assert
      expect(judged([found(EXPECTED, file, 1)], listed, [file], [file]).exit).toBe(0);
    },
  );

  it("lets nothing else by there", () => {
    // Act, Assert
    for (const what of [RULE, NEXT, FORMAT])
      expect(judged([found(what, TEST, 1)], listOf(), [SRC, TEST], [SRC, TEST]).exit).toBe(1);
  });
});

describe("a row (OFF-03)", () => {
  const twice = [found(RULE, SRC, 4), found(RULE, SRC, 9)];

  it("passes at its count", () => {
    // Act, Assert
    expect(judged(twice, listOf(row(RULE, { most: 2 })), [SRC, TEST], [SRC, TEST]).exit).toBe(0);
  });

  it("fails over it, each place said, since which is new can't be known", () => {
    // Act
    const said = judged(twice, listOf(row(RULE, { most: 1 })), [SRC, TEST], [SRC, TEST]);

    // Assert
    expect(said.exit).toBe(1);
    for (const line of ["4", "9"]) expect(said.all).toMatch(new RegExp(`\\b${line}\\b`, "u"));
  });

  it.each([
    ["under it", twice, 3],
    ["matching nothing", [], 1],
  ])("fails %s, so a count only goes down", (_name, finds, count) => {
    // Act
    const said = judged(finds, listOf(row(RULE, { most: count })), [SRC, TEST], [SRC, TEST]);

    // Assert
    expect(said.exit).toBe(1);
    expect(said.all).toContain(SRC);
    expect(said.all).toContain("typescript/no-explicit-any");
  });

  it("isn't made up for by another: one over and one under by as many are both said", () => {
    // Arrange
    const list = listOf(row(RULE, { most: 1 }), row(NEXT, { file: OTHER_FILE, most: 2 }));

    // Act
    const said = judged(
      [...twice, found(NEXT, OTHER_FILE, 1)],
      list,
      [SRC, OTHER_FILE],
      [SRC, OTHER_FILE],
    );

    // Assert
    expect(said.exit).toBe(1);
    expect(said.all).toContain(SRC);
    expect(said.all).toContain(OTHER_FILE);
  });
});

describe("a row as it's written (OFF-03)", () => {
  it.each([
    ["no why", { why: undefined }],
    ["an empty why", { why: "" }],
    ["no approval", { approvedBy: undefined }],
    ["an empty approval", { approvedBy: "" }],
    ["a count of none", { most: 0 }],
    ["a line's number, which moves", { line: 4 }],
  ])("is refused with %s", (_name, over) => {
    // Act, Assert
    expect(() => listOf(row(RULE, {}))).not.toThrow();
    expect(() => listOf(row(RULE, over))).toThrow(Object.keys(over).join(" "));
  });

  it("is refused twice, at one count or two, naming its file; another kind or file is no second", () => {
    // Act, Assert
    expect(() => listOf(row(RULE, {}), row(NEXT, {}), row(RULE, {}))).toThrow(SRC);
    expect(() => listOf(row(RULE, { most: 1 }), row(RULE, { most: 2 }))).toThrow(SRC);
    expect(() =>
      listOf(row(RULE, {}), row(RULE_OFF, {}), row(SAME_RULE, {}), row(RULE, { file: OTHER_FILE })),
    ).not.toThrow();
  });
});

/** A number beside a word, either way round, and no digit against it. */
const counts = (many: Count, word: Words) =>
  new RegExp(`(?<!\\d)${String(many)} ${word}|${word}:? ${String(many)}(?!\\d)`, "u");

describe("the last line (OFF-04)", () => {
  it("says how many of each kind, and those in tests apart", () => {
    // Arrange
    const finds = [
      found(RULE, SRC, 1),
      found(RULE, SRC, 2),
      found(EXPECTED, SRC, 3),
      ...[4, 5, 6].map((line) => found(EXPECTED, TEST, line)),
    ];

    // Act
    const { exit, last } = judged(
      finds,
      listOf(row(RULE, { most: 2 }), row(EXPECTED, {})),
      [SRC, TEST],
      [SRC, TEST],
    );

    // Assert
    expect(exit).toBe(0);
    expect(last).toMatch(counts(2, "lint-rule-hidden"));
    expect(last).toMatch(counts(1, "type-error-hidden"));
    expect(last).toMatch(counts(3, "@ts-expect-error in tests"));
  });

  it("is there with none, and says so", () => {
    // Act, Assert
    expect(judged([], listOf(), [SRC, TEST], [SRC, TEST]).last).toMatch(/\b(?:none|no|0)\b/iu);
  });
});

describe("a file not read (OFF-04)", () => {
  it("fails, naming it, though nothing's found in the others", () => {
    // Act
    const said = judged([], listOf(), [SRC, OTHER_FILE], [SRC]);

    // Assert
    expect(said.exit).toBe(1);
    expect(said.all).toContain(OTHER_FILE);
  });

  it("fails with as many read, one of them another", () => {
    // Act, Assert
    expect(judged([], listOf(), [SRC, OTHER_FILE], [SRC, TEST]).exit).toBe(1);
  });

  it("that doesn't parse says its own name, and failed", () => {
    // Arrange
    const text = "// oxlint-disable\nexport const = 1;\n";

    // Act, Assert
    expect(foundIn(text, SRC)).toBe("not-parsed");

    // Act
    const said = switchedOffIn(heldSourceSchema.parse({ file: SRC, text }));

    // Assert
    expect(said).toMatchObject({ is: "not-parsed", report: { exit: 2 } });
    expect(JSON.stringify(said)).toContain(SRC);
  });
});
