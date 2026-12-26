import { describe, expect, it } from "vitest";
import { type ChangedTests, changedTestsKept } from "#src/daily/testsKept/changedTests.ts";
import { FEATURE, fileAt, parseTo, textOf } from "#tests/helpers/tagged.ts";

/** The files a branch changed, as `pnpm quick` compares them (slice-047f, Design 3). */

const [A, B] = [
  fileAt("packages/dalbo/tests/unit/a.test.ts"),
  fileAt("packages/dalbo/tests/unit/b.test.ts"),
];
const ONE = textOf(`it("one", f);`);
const TWO = textOf(`it("one", f);`, `it("two", f);`);
const said = (...changed: readonly ChangedTests[]) => {
  const { lines, exit } = changedTestsKept(changed, parseTo());
  return { text: lines.join("\n"), exit };
};

const throwing = () => {
  throw new Error("(1:1)");
};

describe("the files a branch changed", () => {
  it("pass with one there now that wasn't", () => {
    // Arrange
    const added = { file: A, was: null, now: TWO };

    // Act
    const { exit } = said(added);

    // Assert
    expect(exit).toBe(0);
  });

  it.each([
    { how: "a test is", now: ONE },
    { how: "its file is", now: null },
  ])("fail where $how gone, and it's named", ({ now }) => {
    // Arrange
    const changed = { file: A, was: TWO, now };

    // Act
    const { text, exit } = said(changed);

    // Assert
    expect(exit).toBe(1);
    expect(text).toContain("two");
    expect(text).toContain(A);
  });

  it("fail for a row out of a table written there", () => {
    // Arrange
    const [was, now] = [
      textOf(`it.each([1, 2, 3])("n %i", f);`),
      textOf(`it.each([1, 3])("n %i", f);`),
    ];

    // Act
    const { exit } = said({ file: A, was, now });

    // Assert
    expect(exit).toBe(1);
  });
});

describe("a test moved between them", () => {
  it("pass where a test has moved from one to another, and don't name it", () => {
    // Arrange
    const [from, to] = [
      { file: A, was: TWO, now: ONE },
      { file: B, was: null, now: textOf(`it("two", f);`) },
    ];

    // Act
    const { text, exit } = said(from, to);

    // Assert
    expect(exit).toBe(0);
    expect(text).not.toContain("two");
  });
});

describe("one that can't be read", () => {
  it.each([
    { when: "now", changed: { file: B, was: ONE, now: textOf(`it("one", `) } },
    { when: "where the branch left", changed: { file: B, was: textOf(`it("one", `), now: ONE } },
  ])("end 2 where one doesn't parse $when, naming it, whatever else is gone", ({ changed }) => {
    // Arrange
    const other = { file: A, was: TWO, now: ONE };

    // Act
    const { text, exit } = said(other, changed);

    // Assert
    expect(exit).toBe(2);
    expect(text).toContain(B);
  });

  it("read a feature by the parser given, and end 2 where that throws", () => {
    // Arrange
    const feature = { file: fileAt("docs/dalbo/features/a.feature"), was: ONE, now: ONE };

    // Act
    const [read, unread] = [
      changedTestsKept([feature], parseTo({ ...FEATURE, children: [] })),
      changedTestsKept([feature], throwing),
    ];

    // Assert
    expect(read.exit).toBe(0);
    expect(unread.exit).toBe(2);
    expect(unread.lines.join("\n")).toContain(feature.file);
  });
});
