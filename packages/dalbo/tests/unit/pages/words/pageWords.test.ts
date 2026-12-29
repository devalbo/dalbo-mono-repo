import { describe, expect, it } from "vitest";
import { codeSpan, said, valueSaid } from "#src/pages/templates/pageWords.ts";

/** Chosen 5: a value written plain only when no Markdown reads it otherwise; else in a code span. */

describe("words on a page", () => {
  it("are written plain when they're words, paths and times", () => {
    // Act, Assert
    expect(said("promote the minimum, from the archive (again)")).toBe(
      "promote the minimum, from the archive (again)",
    );
    expect(said("docs/dalbo/plans/slice-001.md")).toBe("docs/dalbo/plans/slice-001.md");
  });

  it("are put in a code span when Markdown would read them: emphasis, a link, a heading, a break", () => {
    // Act, Assert
    expect(said("the *pages*")).toBe("`the *pages*`");
    expect(said("[a](b)")).toBe("`[a](b)`");
    expect(said("# not a heading")).toBe("`# not a heading`");
    expect(said("two\nlines")).toBe('`"two\\nlines"`');
    expect(said("  spaced")).toBe("`  spaced`");
  });

  it("fence a code span with the fewest backticks no run in it matches, as the formatter does, padded when it must be", () => {
    // Act, Assert
    expect(codeSpan("a `b` c")).toBe("``a `b` c``");
    expect(codeSpan("`x")).toBe("`` `x ``");
    expect(codeSpan("x``")).toBe("` x`` `");
    expect(codeSpan("a ` b `` c")).toBe("```a ` b `` c```");
    expect(codeSpan(" ")).toBe("`   `");
  });

  it("write none for nothing, numbers and yes or no as they are, and anything else as its JSON", () => {
    // Act, Assert
    expect(valueSaid(null)).toBe("none");
    expect(valueSaid(3)).toBe("3");
    expect(valueSaid("the *pages*")).toBe("`the *pages*`");
    expect(valueSaid(false)).toBe("false");
    expect(valueSaid({ b: 1, a: ["x"] })).toBe('`{"a":["x"],"b":1}`');
  });
});
