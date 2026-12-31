import { type ShownWords, shownWords } from "dalbo-brands";
import { commitSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { whyNot } from "dalbo-version-control";

const commit = commitSchema.parse("a".repeat(40));

describe("why version control had no answer", () => {
  it.each<readonly [what: ShownWords, came: Parameters<typeof whyNot>[0], said: ShownWords]>([
    [
      shownWords("its own words, where it failed"),
      { is: "failed", said: shownWords("git log failed") },
      shownWords("git log failed"),
    ],
    [
      shownWords("which commit isn't here"),
      { is: "commit-unknown", commit },
      shownWords(`no commit ${commit} here`),
    ],
  ])("is %s", (_what, came, said) => {
    // Act, Assert
    expect(whyNot(came)).toBe(said);
  });
});
