import { describe, expect, it, vi } from "vitest";
import { writtenInTypeScript } from "#src/daily/testsKept/written.ts";
import { generated, seededRandom } from "#src/inTests/seeded.ts";
import { tagFaults } from "#src/tags/faults.ts";
import { taggedInTypeScript } from "#src/tags/inTypeScript.ts";
import { tagsReport } from "#src/tags/report.ts";
import { carrying, commandsOf, fileAt, filesOf, textOf } from "#tests/helpers/tagged.ts";

/** What a planted fault got past the preset's tests by, in slice-057c's review: none is that slice's doing. In `vitest-preset/tests/unit/tags/`. */

const FILE = fileAt("packages/a/tests/unit/a.test.ts");
const SAID = ["slice:012d"];

describe("a TypeScript file's tests, where a fault got by", () => {
  it("aren't under a call whose table they're written in", () => {
    // Arrange
    const text = textOf(`describe.each([it("in the table", f)])("a", () => { it("b", f); });`);

    // Act
    const read = taggedInTypeScript(FILE, text);

    // Assert
    const tagged = [
      carrying("describe", 1, []),
      carrying("test", 1, []),
      carrying("test", 1, [], [1]),
    ];
    expect(read).toStrictEqual({
      is: "read",
      tagged: tagged.map((one) => ({ file: FILE, ...one })),
      notRead: [],
    });
  });

  it("have the tags written beside options that aren't", () => {
    // Arrange
    const text = textOf(`it("a", { ...shared, tags: ["slice:012d"] }, f);`);

    // Act, Assert
    expect(taggedInTypeScript(FILE, text)).toStrictEqual({
      is: "read",
      tagged: [{ file: FILE, ...carrying("test", 1, SAID) }],
      notRead: [],
    });
  });

  it("are none for a place in a table with nothing in it", () => {
    // Arrange
    const text = textOf(`it.each([1, , 2])("a", f);`);

    // Act, Assert
    expect(writtenInTypeScript(FILE, text)).toMatchObject({
      tests: { tests: [{ name: "a" }, { name: "a" }] },
    });
  });
});

describe("what's said of a tag, where a fault got by", () => {
  it("is that it isn't known, before anything by its group's rule", () => {
    // Arrange
    const files = filesOf({ [FILE]: `it("a", { tags: ["test-id:nonsense"] }, f);` });

    // Act
    const faults = tagFaults(files, commandsOf("slices"), []);

    // Assert
    expect(faults.map(({ code }) => code)).toStrictEqual(["TAG_NOT_KNOWN"]);
  });

  it("is what its group takes, where a right value follows a second colon", () => {
    // Arrange
    const files = filesOf({ [FILE]: `it("a", { tags: ["slice:one:012d"] }, f);` });

    // Act
    const { lines } = tagsReport(files, tagFaults(files, commandsOf("slices"), []));

    // Assert
    expect(lines.join("\n")).toContain("a slice, as 012d");
  });

  it("is its type alone in a shared test, whose ID keeps a shared test's form", () => {
    // Arrange
    const shared = fileAt("packages/a/shared-test/a.ts");
    const text = `it("a", { tags: ["test-type:integration", "test-id:C-A"] }, f);`;

    // Act
    const faults = tagFaults(filesOf({ [shared]: text }), commandsOf("slices"), []);

    // Assert
    expect(faults.map(({ code }) => code)).toStrictEqual(["TYPE_IN_SHARED_TEST"]);
  });
});

describe("a check run over seeds, where a fault got by", () => {
  it("draws mulberry32's own numbers from a seed, each after the last", () => {
    // Arrange
    const random = seededRandom(1);

    // Act
    const drawn = Array.from({ length: 4 }, () => random.below(1000));

    // Assert
    expect(drawn).toStrictEqual([627, 2, 527, 981]);
  });

  it("is given other numbers each time", () => {
    // Arrange
    const drawn = vi.fn<(n: ReturnType<typeof Math.floor>) => void>();

    // Act
    generated(3, ({ below }) => {
      drawn(below(1_000_000));
    });

    // Assert
    expect(new Set(drawn.mock.calls.flat()).size).toBe(3);
  });
});
