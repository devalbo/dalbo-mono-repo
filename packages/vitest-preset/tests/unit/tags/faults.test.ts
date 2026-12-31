import { describe, expect, it } from "vitest";
import { tagFaults } from "#src/tags/faults.ts";
import { type RetiredTag, retiredTagSchema, type TaggedInFile } from "#src/tags/tags.contract.ts";
import { carrying, commandsOf, filesOf } from "#tests/helpers/tagged.ts";

/** Each fault planted, beside what's nearly it and right (slice-031f, TAG-04). */

const UNIT = "packages/a/tests/unit/a.test.ts";
const INTEGRATION = "packages/a/tests/integration/a.test.ts";
const SHARED = "packages/a/shared-test/a.ts";
const FEATURE = "docs/dalbo/features/a.feature";
const COMMANDS = commandsOf("sliks-tx", "slices", "commit-msg");

type Tags = Parameters<typeof carrying>[2];
const faultsIn = (files: Parameters<typeof filesOf>[0], retired: readonly RetiredTag[]) =>
  tagFaults(filesOf(files), COMMANDS, retired).map(
    ({ code, file, line, tag, also }) =>
      `${file}:${line} ${code} ${tag ?? "-"}${also === null ? "" : ` ${also.file}:${also.line}`}`,
  );
const test = (...tags: Tags) => `it("a", { tags: ${JSON.stringify(tags)} }, () => {});\n`;
const inFeature = (...tags: Tags) => [carrying("scenario", 3, tags, [1])];

describe("one tag, wrong by itself", () => {
  it.each([
    [UNIT, "TX-02", "TAG_NOT_KNOWN"],
    [UNIT, "test-phase:chek+", "TAG_NOT_KNOWN"],
    [UNIT, "test-id:P-RENDER", "ID_OF_ANOTHER_TYPE"],
    [UNIT, "test-id:TX-02", "ID_OF_ANOTHER_TYPE"],
    [INTEGRATION, "test-id:U-RENDER", "ID_OF_ANOTHER_TYPE"],
    ["packages/a/tests/property/a.test.ts", "test-id:I-LOCK", "ID_OF_ANOTHER_TYPE"],
    [SHARED, "test-id:U-WRITE", "ID_OF_ANOTHER_TYPE"],
    [UNIT, "test-type:integration", "TYPE_IN_UNIT_FOLDER"],
    [SHARED, "test-type:unit", "TYPE_IN_SHARED_TEST"],
    [UNIT, "command:sliks-rx", "COMMAND_NOT_KNOWN"],
  ])("%s, %s: %s", (file, tag, code) => {
    // Act, Assert
    expect(faultsIn({ [file]: test(tag) }, [])).toStrictEqual([`${file}:1 ${code} ${tag}`]);
  });

  it("is an ID in a feature not of a feature's form, whatever type it's tagged", () => {
    // Arrange
    const tagged = inFeature("test-type:e2e", "test-id:E-SLICE");

    // Act, Assert
    expect(faultsIn({ [FEATURE]: tagged }, [])).toStrictEqual([
      `${FEATURE}:3 ID_OF_ANOTHER_TYPE test-id:E-SLICE`,
    ]);
  });

  it.each([
    [UNIT, ["test-id:U-RENDER", "test-type:unit", "command:slices", "slice:012d", "slice:033"]],
    [INTEGRATION, ["test-type:e2e", "test-id:E-SLICE"]],
    [INTEGRATION, ["test-id:I-STORE", "flaky:load", "flaky:relay", "test-phase:daily+"]],
    ["packages/a/tests/stress/a.test.ts", ["test-id:T-MANY"]],
    ["packages/a/tests/a.test.ts", ["test-id:U-A"]],
    [SHARED, ["test-id:C-WRITE", "command:commit-msg"]],
  ])("isn't there in %s, %j", (file, tags) => {
    // Act, Assert
    expect(faultsIn({ [file]: test(...tags) }, [])).toStrictEqual([]);
  });
});

/** An Outline whose two `Examples` have an ID each, and its own tags. */
const outline = (...own: Tags) => [
  carrying("feature", 1, [], []),
  carrying("scenario", 3, own, [1]),
  carrying("examples", 5, ["test-id:AB-02"], [1, 3]),
  carrying("examples", 9, ["test-id:AB-03"], [1, 3]),
];

const setUp = (value: "any" | "each") => `it("a", { tags: ["store-setup:${value}"] }, () => {});`;

describe("two tags of a group that takes one", () => {
  it("are said at the second, on the same test, the same tag twice too", () => {
    // Arrange
    const tags = ["store-setup:any", "store-setup:any", "test-phase:check+"];

    // Act, Assert
    expect(faultsIn({ [UNIT]: test(...tags) }, [])).toStrictEqual([
      `${UNIT}:1 TAG_SAID_TWICE store-setup:any ${UNIT}:1`,
    ]);
  });

  it("are said on what's inside, naming where it was said above", () => {
    // Arrange
    const text = [
      `describe("a", { tags: ["store-setup:any"] }, () => {`,
      `  it("b", { tags: ["store-setup:each"] }, () => {});`,
      `});`,
      `it("c", { tags: ["store-setup:each"] }, () => {});`,
    ].join("\n");

    // Act, Assert
    expect(faultsIn({ [UNIT]: text }, [])).toStrictEqual([
      `${UNIT}:2 TAG_SAID_TWICE store-setup:each ${UNIT}:1`,
    ]);
  });

  it("aren't said of two tests written on their describe's line", () => {
    // Arrange
    const text = `describe("a", () => { ${setUp("any")} ${setUp("each")} });`;

    // Act, Assert
    expect(faultsIn({ [UNIT]: text }, [])).toStrictEqual([]);
  });

  it("are said of a scenario's ID and its examples', and not of two examples' own", () => {
    // Act, Assert
    expect(faultsIn({ [FEATURE]: outline() }, [])).toStrictEqual([]);
    expect(faultsIn({ [FEATURE]: outline("test-id:AB-01") }, [])).toStrictEqual([
      `${FEATURE}:5 TAG_SAID_TWICE test-id:AB-02 ${FEATURE}:3`,
      `${FEATURE}:9 TAG_SAID_TWICE test-id:AB-03 ${FEATURE}:3`,
    ]);
  });
});

const PAIRS = "packages/a/tests/integration/pairs/a.test.ts";
const JOINS = "joins:code+its-fake";

describe("a test of two that must agree (slice-047g)", () => {
  it("is said by its line where neither it nor what it's under names a pair", () => {
    // Arrange
    const text = `${test(JOINS)}describe("b", () => {\n  it("c", () => {});\n});\n${test()}`;

    // Act
    const said = faultsIn({ [PAIRS]: text }, []);

    // Assert
    expect(said).toStrictEqual([`${PAIRS}:3 PAIR_NOT_NAMED -`, `${PAIRS}:5 PAIR_NOT_NAMED -`]);
  });

  it("names it by itself, or by any it's under", () => {
    // Arrange
    const under = `describe("a", { tags: ["${JOINS}"] }, () => {\n  describe("b", () => {\n    it("c", f);\n  });\n});`;

    // Act
    const said = faultsIn({ [PAIRS]: `${test(JOINS)}${under}` }, []);

    // Assert
    expect(said).toStrictEqual([]);
  });

  it.each([
    INTEGRATION,
    UNIT,
    SHARED,
    "packages/a/tests/integration/deep/pairs/a.test.ts",
    "packages/a/tests/integration/pairs.test.ts",
  ])("names one nowhere else: %s", (file) => {
    // Act
    const said = faultsIn({ [file]: test(JOINS) }, []);

    // Assert
    expect(said).toStrictEqual([`${file}:1 PAIR_OUT_OF_PLACE ${JOINS}`]);
  });
});

describe("the pair a test names", () => {
  it("is one alone, on it and above it counted together", () => {
    // Arrange
    const text = `describe("a", { tags: ["${JOINS}"] }, () => {\n  it("b", { tags: ["joins:code+git"] }, f);\n});`;

    // Act
    const said = faultsIn({ [PAIRS]: text }, []);

    // Assert
    expect(said).toStrictEqual([`${PAIRS}:2 TAG_SAID_TWICE joins:code+git ${PAIRS}:1`]);
  });

  it("is asked of a file whose tests go by another name, and not of one that has none to run", () => {
    // Arrange
    const text = `import { it as check } from "vitest";\ncheck("a", () => {});\n`;

    // Act
    const said = faultsIn(
      { [PAIRS]: text, "packages/a/tests/integration/pairs/rows.ts": text },
      [],
    );

    // Assert
    expect(said).toStrictEqual([`${PAIRS}:1 PAIR_NOT_NAMED -`]);
  });

  it("written wrong is said so, and the test isn't said to name none", () => {
    // Act
    const said = faultsIn({ [PAIRS]: test("joins:its-fake+code") }, []);

    // Assert
    expect(said).toStrictEqual([`${PAIRS}:1 TAG_NOT_KNOWN joins:its-fake+code`]);
  });
});

describe("an ID", () => {
  it("in two places is said at the later, by file and line", () => {
    // Arrange
    const other = "docs/dalbo/features/b.feature";
    const files = { [other]: inFeature("test-id:AB-01"), [FEATURE]: inFeature("test-id:AB-01") };

    // Act, Assert
    expect(faultsIn(files, [])).toStrictEqual([`${other}:3 ID_TWICE test-id:AB-01 ${FEATURE}:3`]);
  });

  it("is never what several are under: it's of the first test there, or of none", () => {
    // Arrange
    const text = [
      `describe("a", { tags: ["test-id:U-A"] }, () => {`,
      `  describe("b", () => {`,
      `    it("c", () => {});`,
      `  });`,
      `});`,
      `describe("d", { tags: ["test-id:U-D"] }, () => {});`,
    ].join("\n");

    // Act, Assert
    expect(faultsIn({ [UNIT]: text }, [])).toStrictEqual([
      `${UNIT}:1 ID_TWICE test-id:U-A ${UNIT}:3`,
      `${UNIT}:6 ID_TWICE test-id:U-D`,
    ]);
  });
});

describe("a tag that has ended", () => {
  const RETIRED = [
    { was: "store-setup:single", endedBy: "slice-040", instead: "write store-setup:each" },
    { was: "epic", endedBy: "slice-041", instead: "write its slice" },
  ].map((row) => retiredTagSchema.parse(row));

  it("is refused by its row, whole or its group's, in the list still or not", () => {
    // Arrange
    const tags = ["store-setup:single", "epic:7", "epics:7"];

    // Act, Assert
    expect(faultsIn({ [UNIT]: test(...tags) }, RETIRED)).toStrictEqual([
      `${UNIT}:1 TAG_RETIRED store-setup:single`,
      `${UNIT}:1 TAG_RETIRED epic:7`,
      `${UNIT}:1 TAG_NOT_KNOWN epics:7`,
    ]);
    expect(faultsIn({ [UNIT]: test("store-setup:each") }, RETIRED)).toStrictEqual([]);
  });
});

describe("a file", () => {
  it("that doesn't parse, or whose tags aren't strings, is said, and the rest judged", () => {
    // Arrange
    const files = { [SHARED]: "const a = ;", [UNIT]: `it("a", { tags: T }, b);\n${test("no")}` };

    // Act, Assert
    expect(faultsIn(files, [])).toStrictEqual([
      `${SHARED}:1 FILE_NOT_PARSED -`,
      `${UNIT}:1 TAG_NOT_READ -`,
      `${UNIT}:2 TAG_NOT_KNOWN no`,
    ]);
  });

  it("whose parser says no line is said at its first", () => {
    // Arrange
    const unread: TaggedInFile = { is: "does-not-parse", line: null };
    const files = new Map([...filesOf({ [FEATURE]: [] }).keys()].map((file) => [file, unread]));

    // Act, Assert
    expect(tagFaults(files, COMMANDS, [])).toMatchObject([{ code: "FILE_NOT_PARSED", line: 1 }]);
  });
});
