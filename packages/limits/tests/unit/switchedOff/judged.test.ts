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
import { switchedOffIn } from "../../../src/switchedOff/found.ts";
import { heldSourceSchema } from "../../../src/switchedOff/switchedOff.contract.ts";

/** OFF-02 to OFF-04 (slice-040): what's found, against the list. */

const OTHER_FILE = "packages/a/src/b.ts";

describe("what's switched off, and not listed (OFF-02)", () => {
  it("passes with nothing found and nothing listed", () => {
    expect(judged([]).passed).toBe(true);
  });

  it.each([RULE, RULE_OFF, EXPECTED, NEXT, FORMAT])("fails, naming its file: $kind", (what) => {
    const said = judged([found(what)]);
    expect(said.passed).toBe(false);
    expect(said.all).toContain(`${SRC}:1`);
  });

  it.each([
    ["another rule", RULE, row(OTHER_RULE)],
    ["the same rule by another of its names", RULE, row(SAME_RULE)],
    ["the same rule, of another kind", RULE, row(RULE_OFF)],
    ["another file", RULE, row(RULE, { file: OTHER_FILE })],
    ["another thing coverage can be told", NEXT, row(FILE)],
  ])("fails, its row for %s, and that row is said too", (_name, what, listed) => {
    const said = judged([found(what)], listOf(listed), [SRC, TEST, OTHER_FILE]);
    expect(said.passed).toBe(false);
    expect(said.all).toContain(`${SRC}:1`);
    expect(judged([], listOf(listed), [SRC, TEST, OTHER_FILE]).passed).toBe(false);
  });

  it("names the rule, so it can be looked up", () => {
    expect(judged([found(RULE)]).all).toContain("typescript/no-explicit-any");
  });
});

describe("what no row allows (OFF-02)", () => {
  it.each([
    ["@ts-ignore", SRC],
    ["@ts-ignore", TEST],
    ["@ts-nocheck", SRC],
    ["@ts-nocheck", TEST],
    ["every-lint-rule", SRC],
    ["every-lint-rule", TEST],
  ] as const)("fails: %s in %s", (what, file) => {
    const said = judged([found(what, file)]);
    expect(said.passed).toBe(false);
    expect(said.all).toContain(`${file}:1`);
  });

  it.each([
    { kind: "type-error-hidden", comment: "@ts-ignore" },
    { kind: "type-error-hidden", comment: "@ts-nocheck" },
    { kind: "lint-rule-hidden" },
  ])("can't be listed: %o", (what) => {
    expect(() => listOf(row(what))).toThrow();
  });
});

describe("`@ts-expect-error` in a test (OFF-02)", () => {
  it.each([TEST, "packages/a/shared-test/a.ts", "packages/a/tests/helpers/a.ts"])(
    "needs no row: %s",
    (file) => {
      expect(judged([found(EXPECTED, file)], listOf(), [file]).passed).toBe(true);
    },
  );

  it.each([SRC, "packages/a/bin/a.ts", "packages/a/src/tests.ts", "packages/a/src/mytests/a.ts"])(
    "needs one anywhere else: %s",
    (file) => {
      expect(judged([found(EXPECTED, file)], listOf(), [file]).passed).toBe(false);
      const listed = listOf(row(EXPECTED, { file }));
      expect(judged([found(EXPECTED, file)], listed, [file]).passed).toBe(true);
    },
  );

  it("lets nothing else by there", () => {
    for (const what of [RULE, NEXT, FORMAT]) expect(judged([found(what, TEST)]).passed).toBe(false);
  });
});

describe("a row (OFF-03)", () => {
  const twice = [found(RULE, SRC, 4), found(RULE, SRC, 9)];

  it("passes at its count", () => {
    expect(judged(twice, listOf(row(RULE, { count: 2 }))).passed).toBe(true);
  });

  it("fails over it, each place said, since which is new can't be known", () => {
    const said = judged(twice, listOf(row(RULE, { count: 1 })));
    expect(said.passed).toBe(false);
    for (const line of ["4", "9"]) expect(said.all).toMatch(new RegExp(`\\b${line}\\b`, "u"));
  });

  it.each([
    ["under it", twice, 3],
    ["matching nothing", [], 1],
  ])("fails %s, so a count only goes down", (_name, finds, count) => {
    const said = judged(finds, listOf(row(RULE, { count })));
    expect(said.passed).toBe(false);
    expect(said.all).toContain(SRC);
    expect(said.all).toContain("typescript/no-explicit-any");
  });

  it("isn't made up for by another: one over and one under by as many are both said", () => {
    const list = listOf(row(RULE, { count: 1 }), row(NEXT, { file: OTHER_FILE, count: 2 }));
    const said = judged([...twice, found(NEXT, OTHER_FILE)], list, [SRC, OTHER_FILE]);
    expect(said.passed).toBe(false);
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
    ["a count of none", { count: 0 }],
    ["a line's number, which moves", { line: 4 }],
  ])("is refused with %s", (_name, over) => {
    expect(() => listOf(row(RULE))).not.toThrow();
    expect(() => listOf(row(RULE, over))).toThrow();
  });

  it("is refused twice, at one count or two, naming its file; another kind or file is no second", () => {
    expect(() => listOf(row(RULE), row(NEXT), row(RULE))).toThrow(SRC);
    expect(() => listOf(row(RULE, { count: 1 }), row(RULE, { count: 2 }))).toThrow(SRC);
    expect(() =>
      listOf(row(RULE), row(RULE_OFF), row(SAME_RULE), row(RULE, { file: OTHER_FILE })),
    ).not.toThrow();
  });
});

/** A number beside a word, either way round, and no digit against it. */
const counts = (many: unknown, word: unknown) =>
  new RegExp(
    `(?<!\\d)${String(many)} ${String(word)}|${String(word)}:? ${String(many)}(?!\\d)`,
    "u",
  );

describe("the last line (OFF-04)", () => {
  it("says how many of each kind, and those in tests apart", () => {
    const finds = [
      found(RULE, SRC, 1),
      found(RULE, SRC, 2),
      found(EXPECTED, SRC, 3),
      ...[4, 5, 6].map((line) => found(EXPECTED, TEST, line)),
    ];
    const { passed, last } = judged(finds, listOf(row(RULE, { count: 2 }), row(EXPECTED)));
    expect(passed).toBe(true);
    expect(last).toMatch(counts(2, "lint-rule-hidden"));
    expect(last).toMatch(counts(1, "type-error-hidden"));
    expect(last).toMatch(counts(3, "@ts-expect-error in tests"));
  });

  it("is there with none, and says so", () => {
    expect(judged([]).last).toMatch(/\b(?:none|no|0)\b/iu);
  });
});

describe("a file not read (OFF-04)", () => {
  it("fails, naming it, though nothing's found in the others", () => {
    const said = judged([], listOf(), [SRC, OTHER_FILE], [SRC]);
    expect(said.passed).toBe(false);
    expect(said.all).toContain(OTHER_FILE);
  });

  it("fails with as many read, one of them another", () => {
    expect(judged([], listOf(), [SRC, OTHER_FILE], [SRC, TEST]).passed).toBe(false);
  });

  it("that doesn't parse says its own name, and failed", () => {
    const text = "// oxlint-disable\nexport const = 1;\n";
    expect(foundIn(text)).toBe("not-parsed");
    const said = switchedOffIn(heldSourceSchema.parse({ file: SRC, text }));
    expect(said).toMatchObject({ is: "not-parsed", report: { passed: false } });
    expect(JSON.stringify(said)).toContain(SRC);
  });
});
