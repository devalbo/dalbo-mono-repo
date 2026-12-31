import { shownWords } from "dalbo-brands";
import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { resultIn, resultText } from "#src/counts/kept.ts";
import { count, resultWith } from "#tests/helpers/results.ts";

/** A kept result, written and read back (src/counts/kept.ts). */

const NAMED = shownWords("lint-dailies.json");

describe("a kept result", () => {
  it.each([
    { what: "none", counts: [] },
    { what: "two", counts: [count("let", "a.ts", 2, true), count("let", "b.ts", 1, true)] },
  ])("is read back as it was with $what counted, a line each", ({ counts }) => {
    // Arrange
    const result = resultWith({ counts });

    // Act
    const text = resultText(result);

    // Assert
    expect(resultIn(fileTextSchema.parse(text), NAMED)).toStrictEqual({ is: "read", result });
    expect(text.split("\n").filter((line) => line.startsWith('{"of"'))).toHaveLength(counts.length);
  });
});

/** What's wrong with it; `read` where nothing is. */
const whyOf = (answer: ReturnType<typeof resultIn>) =>
  answer.is === "wrong" ? answer.why : "read";

describe("one that isn't of its shape", () => {
  it.each([
    {
      what: "without a field",
      written: { ...resultWith({}), commit: undefined },
      why: "isn't a check's result: commit is missing",
    },
    {
      what: "of another format",
      written: { ...resultWith({}), format: 2 },
      why: "is format 2, and this reads format 1",
    },
    {
      what: "that says no format",
      written: { ...resultWith({}), format: undefined },
      why: "isn't a check's result: format",
    },
    {
      what: "with a field that isn't the shape's",
      written: { ...resultWith({}), more: 1 },
      why: "isn't a check's result: Unrecognized key: \"more\"",
    },
  ])("is named, with what's wrong, $what", ({ written, why }) => {
    // Act
    const answer = resultIn(fileTextSchema.parse(JSON.stringify(written)), NAMED);

    // Assert
    expect(whyOf(answer)).toContain(`${NAMED} ${why}`);
  });

  it("is named where it isn't JSON", () => {
    // Act
    const answer = resultIn(fileTextSchema.parse("{"), NAMED);

    // Assert
    expect(answer).toStrictEqual({
      is: "wrong",
      why: `${NAMED} isn't a check's result: it isn't JSON`,
    });
  });
});
