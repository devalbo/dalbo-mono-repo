import type { ShownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { askedOf } from "#src/expected/runAsked.ts";
import { type FileCollected, refusingWrittenOff } from "#src/expected/writtenOff.ts";

/** What a run is told of the tests written off, the run stood in (src/expected/writtenOff.ts; slice-040, OFF-05). */

const NO_FILTER = {};

describe("what a run was asked for", () => {
  it.each([
    ["nothing", NO_FILTER, []],
    ["an empty list of tags, and files whole", { ...NO_FILTER, tagsFilter: [] }, [undefined, []]],
  ])("is every test, given %s", (_name, filters, lines) => {
    // Arrange
    const files = lines.map((testLines) => ({ testLines }));

    // Act, Assert
    expect(askedOf(filters, files)).toBe("every-test");
  });

  it.each([
    ["a name", { ...NO_FILTER, testNamePattern: /a/u }, undefined],
    ["a tag", { ...NO_FILTER, tagsFilter: ["slice:040"] }, undefined],
    ["a line of one file", NO_FILTER, [3]],
  ])("is some, given %s", (_name, filters, testLines) => {
    // Act, Assert
    expect(askedOf(filters, [{ testLines: undefined }, { testLines }])).toBe("some-by-a-filter");
  });
});

const BLOCKED = "blocked-by:slice-002e";
/** A file with a test that runs, one skipped with no tag, and one skipped by a tag its project is told to skip. */
const file: FileCollected = {
  relativeModuleId: "tests/unit/a.test.ts",
  children: {
    allTests: () => [
      { fullName: "runs", tags: [], options: { mode: "run" } },
      { fullName: "skipped", tags: ["slice:040"], options: { mode: "skip" } },
      { fullName: "blocked", tags: [BLOCKED], options: { mode: "skip" } },
    ],
  },
  project: { config: { tags: [{ name: "slice:040" }, { name: BLOCKED, skip: true }] } },
};

const saidOf = (filters: Parameters<typeof askedOf>[0], files: readonly FileCollected[]) => {
  const said: ShownWords[] = [];
  const { onInit, onTestRunStart, onTestRunEnd } = refusingWrittenOff((words) => {
    said.push(words);
  });
  onInit({ config: filters });
  onTestRunStart([]);
  onTestRunEnd(files);
  return said;
};

describe("the refusal at a run's end", () => {
  it("is given once, naming each such test and no other", () => {
    // Act
    const [words, ...more] = saidOf(NO_FILTER, [file]);

    // Assert
    expect(more).toStrictEqual([]);
    expect(String(words).split("\n").slice(1, -1)).toStrictEqual([
      "  tests/unit/a.test.ts > skipped: skipped with no tag that says why. Give it one (blocked-by:<slice>, …), or take the skip off",
    ]);
  });

  it("isn't given in a run with none, or one asked for some", () => {
    // Act, Assert
    expect(saidOf(NO_FILTER, [])).toStrictEqual([]);
    expect(saidOf({ ...NO_FILTER, tagsFilter: ["slice:040"] }, [file])).toStrictEqual([]);
  });
});
