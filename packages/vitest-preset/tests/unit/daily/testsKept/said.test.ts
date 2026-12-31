import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { testsKeptSaid } from "#src/daily/testsKept/said.ts";
import {
  type CountedByType,
  listedCommitSchema,
  type TestsCompared,
  testsPlaceSchema,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { fileAt } from "#tests/helpers/tagged.ts";
import { inFile, kept, NOTHING } from "#tests/helpers/keptTests.ts";

/** What `tests-kept` says, (slice-047f): what's gone, fewer or weaker is named, and none of it fails; a person judges it. */

const FILE = "packages/dalbo/tests/unit/a.test.ts";
const said = (compared: Partial<TestsCompared>) => {
  const { lines } = testsKeptSaid({ ...NOTHING, ...compared }, new Map(), null);
  return { text: lines.join("\n") };
};

const landing = (hex: "a" | "b") => ({
  commit: listedCommitSchema.parse(hex.repeat(40)),
  subject: shownWords(`slice-00${hex} a change`),
});

describe("what's given back", () => {
  it("is what to say and no verdict, with fewer too", () => {
    // Arrange
    const place = testsPlaceSchema.parse("packages/facts");
    const compared: TestsCompared = { ...NOTHING, fewer: [{ place, type: "unit", by: 1 }] };

    // Act
    const given = testsKeptSaid(compared, new Map(), null);

    // Assert
    expect(Object.keys(given)).toStrictEqual(["lines"]);
  });
});

describe("what's said", () => {
  it("is how many are added and moved, where nothing's gone", () => {
    // Arrange
    const compared = { added: 1234, moved: 56 };

    // Act
    const { text } = said(compared);

    // Assert
    expect(text).toMatch(/1,?234/u);
    expect(text).toContain("56");
  });

  it("names each gone, and its file, though there are no fewer", () => {
    // Arrange
    const gone = [inFile(FILE, kept("a > one", {}), kept("a > two", {}))];

    // Act
    const { text } = said({ gone, added: 2 });

    // Assert
    for (const word of [FILE, "a > one", "a > two"]) expect(text).toContain(word);
  });
});

describe("what's said of a place with fewer, or a weaker test", () => {
  it("names a place with fewer, its type and by how many, before the tests gone from it", () => {
    // Arrange
    const place = testsPlaceSchema.parse("packages/facts");

    // Act
    const { text } = said({
      gone: [inFile(FILE, kept("a > one", {}))],
      fewer: [{ place, type: "property", by: 7 }],
    });

    // Assert
    expect(text).toMatch(/^(?=.*packages\/facts)(?=.*property)(?=.*\b7\b).*$/mu);
    expect(text.indexOf("property")).toBeLessThan(text.indexOf("a > one"));
  });

  it.each([
    { by: 1, words: /\b1 fewer unit test\b/u },
    { by: 2, words: /\b2 fewer unit tests\b/u },
  ])("counts it in words: $by", ({ by, words }) => {
    // Arrange
    const place = testsPlaceSchema.parse("packages/facts");

    // Act
    const { text } = said({ fewer: [{ place, type: "unit", by }] });

    // Assert
    expect(text).toMatch(words);
  });
});

describe("what's said of one test, or several of its name", () => {
  it("names several of one name once, with how many", () => {
    // Arrange
    const gone = [inFile(FILE, kept("one", {}), kept("one", {}), kept("one", {}))];

    // Act
    const { text } = said({ gone });

    // Assert
    expect(text.match(/\bone\b/gu)).toHaveLength(1);
    expect(text).toMatch(/one.*\b3\b/u);
  });

  it("names both files of one that's moved and weaker", () => {
    // Arrange
    const was = { file: fileAt(FILE), test: kept("one", {}) };
    const now = { file: fileAt("packages/dalbo/tests/stress/b.test.ts"), test: kept("one", {}) };

    // Act
    const { text } = said({ moved: 1, weaker: [{ was, now }] });

    // Assert
    for (const { file } of [was, now]) expect(text).toContain(file);
  });

  it("names one that's weaker, with what it was and what it is", () => {
    // Arrange
    const was = { file: fileAt(FILE), test: kept("a > one", { setup: "each" }) };
    const now = { file: was.file, test: kept("a > one", { runs: "by-hand", setup: "none" }) };

    // Act
    const { text } = said({ weaker: [{ was, now }] });

    // Assert
    expect(text).toMatch(
      /^(?=.*a > one)(?=.*check\+)(?=.*by-hand)(?=.*\beach\b)(?=.*\bnone\b).*$/mu,
    );
  });
});

describe("what's said at a landing", () => {
  it("names every landing that changed a gone test's file, by its commit and its subject", () => {
    // Arrange
    const landings = new Map([[fileAt(FILE), [landing("a"), landing("b")]]]);

    // Act
    const { lines } = testsKeptSaid(
      { ...NOTHING, gone: [inFile(FILE, kept("one", {}))] },
      landings,
      null,
    );

    // Assert
    const text = lines.join("\n");
    for (const word of ["aaaaaaa", "bbbbbbb", "slice-00a a change", "slice-00b a change"])
      expect(text).toContain(word);
  });
});

describe("what's said of the counts", () => {
  it("has each place's counts by type, then and now, where they're given", () => {
    // Arrange
    const none: CountedByType = {
      unit: 0,
      property: 0,
      integration: 0,
      e2e: 0,
      stress: 0,
      shared: 0,
    };
    const counts = new Map([
      [
        testsPlaceSchema.parse("packages/facts"),
        { was: { ...none, unit: 178 }, now: { ...none, unit: 191, property: 13 } },
      ],
    ]);

    // Act
    const { lines } = testsKeptSaid(
      { ...NOTHING, gone: [inFile(FILE, kept("one", {}))] },
      new Map(),
      counts,
    );

    // Assert
    const text = lines.join("\n");
    for (const word of ["packages/facts", "unit", "178", "191", "property", "13"])
      expect(text).toContain(word);
    // It's asked in `quick` alone.
    expect(text).not.toContain("hand-off");
  });
});
