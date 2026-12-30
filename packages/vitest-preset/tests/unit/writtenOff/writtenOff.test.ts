import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";
import { testTagSchema } from "#src/tags/tags.contract.ts";
import { writtenOffSchema } from "#src/expected/writtenOff.contract.ts";
import { writtenOffRefused } from "#src/expected/writtenOff.ts";
import { runOver } from "./planted.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * OFF-05 (slice-040), Vitest's half: a test skipped where it's written says why by a tag, or fails its run; and none is
 * marked `only`. What Vitest gives each was tried first, 5.1.2, 2026-12-23.
 */

const PASSES = 'it("runs", () => {});\n';
const A = "tests/unit/a.test.ts";

/** Each way to skip one with no tag, and its name as Vitest has it. */
const UNTAGGED = [
  { source: 'it.skip("one", () => {});', name: "one" },
  { source: 'test.skip("two", () => {});', name: "two" },
  { source: 'it.todo("three");', name: "three" },
  { source: 'describe.skip("four", () => { it("inside", () => {}); });', name: "four > inside" },
  { source: 'describe.todo("five", () => { it("inside", () => {}); });', name: "five > inside" },
  { source: 'it("six", { skip: true }, () => {});', name: "six" },
  { source: 'it.skip.each([1, 2])("seven %i", () => {});', name: "seven 1" },
  { source: 'it.skip("eight", { tags: ["slice:040"] }, () => {});', name: "eight" },
];

describe("a test skipped where it's written, with no tag that says why", () => {
  it("fails the run, though every other passed, each named with its file", () => {
    // Act
    const { status, said, refused } = runOver(
      {
        "a.test.ts": PASSES + UNTAGGED.map(({ source }) => source).join("\n"),
        "b.test.ts": PASSES,
      },
      {},
    );

    // Assert
    expect(status, said).toBe(1);
    const names = [...UNTAGGED.map(({ name }) => name), "seven 2"];
    expect(refused.toSorted(), said).toStrictEqual(
      names.map((name) => `${A} > ${name}`).toSorted(),
    );
  });

  it("isn't one that skips itself as it runs, which fails its run by its own name", () => {
    // Act
    const { status, said, refused } = runOver(
      {
        "a.test.ts": `${PASSES}it("itself", (context) => { context.skip(); });\n`,
      },
      {},
    );

    // Assert
    expect(status, said).toBe(1);
    expect(refused).toStrictEqual([]);
    expect(said).toContain(`${A} > itself: it skipped itself, and nothing beside it says so`);
  });
});

describe("a test skipped by a tag", () => {
  const TAGS = [
    "blocked-by:slice-002e",
    "test-phase:by-hand",
    "test-phase:daily+",
    "test-type:stress",
  ];
  const tagged = TAGS.map((tag, at) => `it("t${at}", { tags: ["${tag}"] }, () => {});`).join("\n");

  it("passes, by each such tag, and with a skip written there too", () => {
    // Arrange
    const both = 'it.skip("both", { tags: ["blocked-by:slice-002e"] }, () => {});\n';

    // Act
    const { status, said } = runOver({ "a.test.ts": `${PASSES}${tagged}\n${both}` }, {});

    // Assert
    expect(status, said).toBe(0);
    expect(said).toMatch(/Tests {2}1 passed \| 5 skipped/u);
  });

  it("fails skipped by hand in a run its tag doesn't stop", () => {
    // Arrange
    const daily = 'it.skip("daily", { tags: ["test-phase:daily+"] }, () => {});\n';
    const files = { "a.test.ts": PASSES + daily };

    // Act, Assert
    expect(runOver(files, {}).status).toBe(0);

    // Act
    const { status, said, refused } = runOver(files, { run: "daily" });

    // Assert
    expect(status, said).toBe(1);
    expect(refused).toStrictEqual([`${A} > daily`]);
  });
});

describe("a run asked for some of its tests", () => {
  const files = {
    "a.test.ts": `${PASSES}it("left out", () => {});\nit.skip("written off", () => {});\n`,
    "b.test.ts": PASSES,
  };

  it.each([
    ["by a name", ["-t", "runs"]],
    ["by a line", [`${A}:1`]],
    ["by a tag", ["--tags-filter=!test-phase:by-hand"]],
  ])("passes %s, those left out and one written off alike", (_name, words) => {
    // Act
    const { status, said, refused } = runOver(files, { words });

    // Assert
    expect(status, said).toBe(0);
    expect(refused).toStrictEqual([]);
  });

  it("is judged where it's asked by a file, which leaves no test of it out", () => {
    // Act
    const { status, said, refused } = runOver(files, { words: [A] });

    // Assert
    expect(status, said).toBe(1);
    expect(refused).toStrictEqual([`${A} > written off`]);
  });
});

describe("a test marked `only`", () => {
  it("fails, by its name, an option or its describe, each in a file of its own", () => {
    // Act
    const { status, said } = runOver(
      {
        "a.test.ts": `${PASSES}it.only("by name", () => {});\n`,
        "b.test.ts": 'it("by option", { only: true }, () => {});\n',
        "c.test.ts": 'describe.only("by describe", () => { it("inside", () => {}); });\n',
      },
      {},
    );

    // Assert
    expect(status, said).toBe(1);
    expect(said).toContain("Unexpected .only modifier");
    for (const file of ["a", "b", "c"])
      expect(said).toMatch(new RegExp(`FAIL .*tests/unit/${file}\\.test\\.ts`, "u"));
  });
});

describe("the refusal's lines", () => {
  type Off = z.input<typeof writtenOffSchema>;
  const off = (tags: Readonly<Off["tags"]>, mode: Off["mode"]) =>
    writtenOffSchema.parse({ file: A, test: "a > b", mode, tags });
  const BLOCKED = testTagSchema.parse("blocked-by:slice-002e");
  const LINE = `  ${A} > a > b: skipped with no tag that says why. Give it one (blocked-by:<slice>, …), or take the skip off`;

  it("are one for each test with none of the tags told to skip", () => {
    // Arrange
    const tests = [
      off([], "skip"),
      off([], "todo"),
      off(["slice:040"], "skip"),
      off([BLOCKED], "skip"),
    ];

    // Act, Assert
    expect(writtenOffRefused("every-test", tests, new Set([BLOCKED]))).toStrictEqual([
      LINE,
      LINE,
      LINE,
    ]);
  });

  it("are none where its tag is one of several, and one where that tag isn't told to skip", () => {
    // Arrange
    const tests = [off(["slice:040", BLOCKED], "skip")];

    // Act, Assert
    expect(writtenOffRefused("every-test", tests, new Set([BLOCKED]))).toStrictEqual([]);
    expect(writtenOffRefused("every-test", tests, new Set())).toStrictEqual([LINE]);
  });

  it("are none in a run asked for some", () => {
    // Act, Assert
    expect(writtenOffRefused("some-by-a-filter", [off([], "skip")], new Set())).toStrictEqual([]);
  });
});
