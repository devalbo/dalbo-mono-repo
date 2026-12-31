import { shownWords } from "dalbo-brands";
import { type Answer, type Failed } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import { allOf, answered, onward, readAs } from "#src/answering.ts";

/** Answers made of git's own: what couldn't be answered is handed on as it is (slice-057o). */

const failedBy = (words: ReturnType<typeof String.raw>): Failed => ({
  is: "failed",
  said: shownWords(words),
});
const NEVER = () => {
  throw new Error("a failure was read as an answer");
};

describe("what's made of an answer", () => {
  it("is what it's read as, and what's asked by it", () => {
    // Act
    const read = readAs(answered(3), (three) => three + 1);
    const asked = onward(answered(3), (three) => failedBy(`${String(three)} is refused`));

    // Assert
    expect(read).toStrictEqual({ is: "answered", answer: 4 });
    expect(asked).toStrictEqual({ is: "failed", said: "3 is refused" });
  });

  it("is the failure itself for one that failed, with nothing read", () => {
    // Arrange
    const failed: Answer<null> = failedBy("fatal: no");

    // Act
    const each = [readAs(failed, NEVER), onward(failed, NEVER)];

    // Assert
    expect(each).toStrictEqual([failed, failed]);
  });
});

describe("all of some answers", () => {
  it("are each as it is, in order, one that's null or a list among them", () => {
    // Act
    const all = allOf([answered(null), answered([1, 2]), answered([])]);

    // Assert
    expect(all).toStrictEqual({ is: "answered", answer: [null, [1, 2], []] });
  });

  it("are the first failure where any failed", () => {
    // Act
    const all = allOf([answered(1), failedBy("the first"), failedBy("the second")]);

    // Assert
    expect(all).toStrictEqual({ is: "failed", said: "the first" });
  });
});
