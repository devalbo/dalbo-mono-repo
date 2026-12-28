import { describe, expect, it } from "vitest";
import { tagFaults } from "../../../src/tags/faults.ts";
import { tagsReport } from "../../../src/tags/report.ts";
import { retiredTagSchema } from "../../../src/tags/tags.contract.ts";
import { carrying, commandsOf, filesOf } from "../../helpers/tagged.ts";

/** What the check of the tags says, and its exit (slice-031f, TAG-11). */

const RETIRED = [
  retiredTagSchema.parse({ was: "epic", endedBy: "slice-041", instead: "write its slice" }),
];
const reported = (files: Parameters<typeof filesOf>[0]) => {
  const read = filesOf(files);
  return tagsReport(read, tagFaults(read, commandsOf("poll"), RETIRED), RETIRED);
};
const SOUND = {
  "docs/dalbo/features/a.feature": [
    carrying("feature", 1, []),
    carrying("scenario", 3, ["test-id:AB-01"], [1]),
    carrying("scenario", 6, [], [1]),
    carrying("examples", 9, ["test-id:AB-02"], [1, 6]),
    carrying("scenario", 12, [], [1]),
  ],
  "packages/a/tests/unit/a.test.ts": `describe("a", () => { it("b", { tags: ["test-id:U-B"] }, c); });\nit("d", e);`,
  "packages/a/tests/helpers/b.ts": "export const b = 1;",
  "packages/a/shared-test/c.ts": `it("f", g);`,
};
const READ = [
  "read: 1 features, 3 scenarios; 2 files in tests/, 2 tests; 1 in shared-test/, 1 tests",
  "no test-id: 1 of 3 scenarios, 2 of 3 tests",
];

const wrong = (line: Parameters<typeof carrying>[1], ...tags: Parameters<typeof carrying>[2]) =>
  carrying("scenario", line, tags);

describe("the check's report", () => {
  it("says what it read, and that nothing's wrong", () => {
    // Act, Assert
    expect(reported(SOUND)).toEqual({
      lines: ["test tags: none wrong", ...READ],
      exit: 0,
      read: { features: 3, tests: 2, "shared-test": 1 },
    });
  });
});

describe("the check's report of faults", () => {
  it("says each fault, and what would be right", () => {
    // Arrange
    const file = "docs/dalbo/features/b.feature";

    // Act
    const { lines, exit } = reported({
      ...SOUND,
      [file]: [
        wrong(1, "test-phase:chek+"),
        wrong(2, "AB-03"),
        wrong(3, "slice:12"),
        wrong(4, "epic:7"),
        wrong(5, "test-id:AB-01"),
        wrong(6, "command:pol"),
        wrong(7, "test-id:U-A"),
      ],
      "packages/a/tests/unit/z.test.ts": `it("a", { tags: ["test-type:property"] }, b); it("c", { tags: T }, d);`,
      "packages/a/shared-test/z.ts": `it("a", { tags: ["test-type:unit"] }, b);`,
      "packages/b/tests/z.ts": "const a = ;",
    });

    // Assert
    const groups =
      "slice, test-id, command, test-type, test-phase, blocked-by, flaky, store-setup or joins";
    expect(lines.slice(0, -2)).toEqual([
      "test tags: 11 to put right",
      `  ${file}:1  TAG_NOT_KNOWN  test-phase:chek+: quick+, check+, daily+ or by-hand`,
      `  ${file}:2  TAG_NOT_KNOWN  AB-03: a tag is group:value, and the groups are ${groups}`,
      `  ${file}:3  TAG_NOT_KNOWN  slice:12: a slice, as 012d`,
      `  ${file}:4  TAG_RETIRED  epic:7: ended by slice-041; write its slice`,
      `  ${file}:5  ID_TWICE  test-id:AB-01, also at docs/dalbo/features/a.feature:3`,
      `  ${file}:6  COMMAND_NOT_KNOWN  command:pol: no such command in the catalog`,
      `  ${file}:7  ID_OF_ANOTHER_TYPE  test-id:U-A: not the form of its type's IDs`,
      "  packages/a/shared-test/z.ts:1  TYPE_IN_SHARED_TEST  test-type:unit: a shared test is of the type of each run that has it",
      "  packages/a/tests/unit/z.test.ts:1  TYPE_IN_UNIT_FOLDER  test-type:property: what's in tests/unit/ is a unit test",
      "  packages/a/tests/unit/z.test.ts:1  TAG_NOT_READ  a test's tags are a list of plain strings, written in its own options",
      "  packages/b/tests/z.ts:1  FILE_NOT_PARSED  it doesn't parse, so its tags aren't read",
    ]);
    expect(exit).toBe(1);
  });
});

describe("the check's report, at its edges", () => {
  it("fails where a place gave nothing: a list that's empty isn't one with nothing wrong", () => {
    // Act
    const { lines, exit, read } = reported({
      "packages/a/shared-test/c.ts": "export const c = 1;",
    });

    // Assert
    expect(lines.slice(0, 4)).toEqual([
      "test tags: 3 to put right",
      "  nothing read in docs/dalbo/features/",
      "  nothing read in tests/",
      "  nothing read in shared-test/",
    ]);
    expect(exit).toBe(1);
    expect(read).toEqual({ features: 0, tests: 0, "shared-test": 0 });
  });

  it("says a tag alone where there's nothing to say of it", () => {
    // Arrange
    const [[file] = []] = filesOf(SOUND);
    const { tag, line } = { ...carrying("test", 2, ["slice:012d"]).tags[0] };
    const faults = (["TAG_NOT_KNOWN", "TAG_RETIRED"] as const).flatMap((code) =>
      file === undefined || tag === undefined || line === undefined
        ? []
        : [{ code, file, line, tag, also: null }],
    );

    // Act, Assert
    expect(tagsReport(filesOf(SOUND), faults).lines.slice(1, 3)).toEqual([
      "  docs/dalbo/features/a.feature:2  TAG_NOT_KNOWN  slice:012d: ",
      "  docs/dalbo/features/a.feature:2  TAG_RETIRED  slice:012d",
    ]);
  });

  it("goes by the list there is, given none", () => {
    // Act, Assert
    expect(tagsReport(filesOf(SOUND), []).lines[0]).toBe("test tags: none wrong");
  });
});
