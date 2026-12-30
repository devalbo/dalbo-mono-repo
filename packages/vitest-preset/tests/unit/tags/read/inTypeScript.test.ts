import { taggedInTypeScript, type testFileTextSchema } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { Tagged } from "#src/tags/tags.contract.ts";
import { carrying, fileAt, textOf } from "#tests/helpers/tagged.ts";

/** A TypeScript file's tags, read from its text (slice-031f, TAG-03). */

const FILE = fileAt("packages/a/tests/unit/a.test.ts");
const read = (...lines: Parameters<typeof carrying>[2]) =>
  taggedInTypeScript(FILE, textOf(...lines));
const found = (
  tagged: readonly ReturnType<typeof carrying>[],
  notRead: Parameters<typeof carrying>[3],
) => ({
  is: "read",
  tagged: tagged.map((one) => ({ file: FILE, ...one })),
  notRead,
});

describe("a TypeScript file's tags", () => {
  it("are read on a test, and on each describe it's under", () => {
    // Arrange
    const text = [
      `describe("a", { tags: ["slice:012d"] }, () => {`,
      `  describe("b", () => {`,
      `    it("c", { tags: ["test-id:U-C", 'flaky:load'], timeout: 5 }, () => {});`,
      `    test("d", () => {});`,
      `  });`,
      `});`,
      `it("e", { "tags": [] }, () => {});`,
    ];

    // Act, Assert
    expect(read(...text)).toStrictEqual(
      found(
        [
          carrying("describe", 1, ["slice:012d"], []),
          carrying("describe", 2, [], [1]),
          carrying("test", 3, ["test-id:U-C", "flaky:load"], [1, 2]),
          carrying("test", 4, [], [1, 2]),
          carrying("test", 7, [], []),
        ],
        [],
      ),
    );
  });

  it.each<[call: z.input<typeof testFileTextSchema>, on: Tagged["on"]]>([
    ["describe.each([1])", "describe"],
    ["suite", "describe"],
    ["it.each<number>([1])", "test"],
    ["it.for([1])", "test"],
    ["it.each`a`", "test"],
    ["it.skip", "test"],
    ["test.concurrent.each([1])", "test"],
    ["it.skipIf(slow)", "test"],
    ["it.runIf(linked).each([1])", "test"],
  ])("are read on %s, once", (call, on) => {
    // Act, Assert
    expect(read(`${call}("a", { tags: ["slice:012d"] }, () => {});`)).toStrictEqual(
      found([carrying(on, 1, ["slice:012d"], [])], []),
    );
  });
});

describe("a TypeScript file's text", () => {
  it("is read past code only TypeScript has, and words that are two bytes or four", () => {
    // Arrange
    const text = [
      `const a = <T,>(x: T): x is T & {} => true satisfies boolean;`,
      `enum Of { A = "é🦋" }`,
      `it("🦋", { tags: ["slice:012d"] }, () => {});`,
    ];

    // Act, Assert
    expect(read(...text)).toStrictEqual(found([carrying("test", 3, ["slice:012d"], [])], []));
  });

  it("gives nothing that only looks like a test", () => {
    // Arrange
    const text = [
      `/it/.test("a"); exit("a", { tags: ["b"] }); run()("a"); const own = test.extend({ a: 1 });`,
      `// it("a", { tags: ["b"] }, () => {});`,
      `const said = 'it("a", { tags: ["b"] }, () => {})';`,
    ];

    // Act, Assert
    expect(read(...text)).toStrictEqual(found([], []));
  });
});

describe("a test's options", () => {
  it.each([
    [`it("a", { tags: TAGS }, () => {});`],
    [`it("a", { tags: ["slice:012d", tag] }, () => {});`],
    [`it("a", { tags: [\`slice:\${one}\`] }, () => {});`],
    [`it("a", { tags: [7] }, () => {});`],
    [`it("a", { tags: [""] }, () => {});`],
    [`it("a", { tags: "slice:012d" }, () => {});`],
    [`it("a", { ...shared }, () => {});`],
    [`it("a", options, () => {});`],
    [`it("a", OPTIONS, run);`],
    [`it("a", OPTIONS, runs(1));`],
  ])("aren't read where they aren't plain strings, and its file's others are: %s", (line) => {
    // Act, Assert
    expect(read(line, `it("b", { tags: ["slice:012d"] }, () => {});`)).toStrictEqual(
      found([carrying("test", 1, [], []), carrying("test", 2, ["slice:012d"], [])], [1]),
    );
  });
});

describe("a test's options with no tags in them", () => {
  it("give no tags where they say none, or there are none", () => {
    // Arrange
    const text = [
      `it("a", throwing);`,
      `it("b", throwing, 5);`,
      `it("c", { timeout: 5 }, a);`,
      `it("d", () => {}, SLOW);`,
    ];

    // Act, Assert
    expect(read(...text)).toStrictEqual(
      found(
        text.map((_, at) => carrying("test", at + 1, [], [])),
        [],
      ),
    );
  });

  it("are read past a place in the list with nothing in it", () => {
    // Act, Assert
    expect(read(`it("a", { tags: [, "slice:012d"] }, () => {});`)).toStrictEqual(
      found([carrying("test", 1, ["slice:012d"], [])], []),
    );
  });

  it("isn't read where it doesn't parse, and it says at which line", () => {
    // Act, Assert
    expect(read("const a = 1;", "const b = ;")).toStrictEqual({ is: "does-not-parse", line: 2 });
  });
});
