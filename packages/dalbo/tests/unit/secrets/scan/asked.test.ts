import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { cliWordSchema } from "#src/cli/words.ts";
import { askedOf } from "#src/secrets/scan/asked.ts";

/** What `bin/scrubCheck.ts` is asked, from its words (slice-012a's, and slice-024's Designs 2, 3, 5). */

const asked = (...words: readonly z.input<typeof cliWordSchema>[]) =>
  askedOf(
    words.map((word) => cliWordSchema.parse(word)),
    false,
  );

describe("askedOf, the repo and a row (slice-024)", () => {
  it("reads --repo, with a list when it's given", () => {
    // Act, Assert
    expect(asked("--repo")).toStrictEqual({ is: "repo", list: null });
    expect(asked("--repo", "--allowed", "l.json")).toStrictEqual({ is: "repo", list: "l.json" });
  });

  it("reads --row with its list", () => {
    // Act, Assert
    expect(asked("--row", "a.md:3", "--allowed", "l.json")).toStrictEqual({
      is: "row",
      place: { file: "a.md", line: 3 },
      list: "l.json",
    });
  });

  it.each([
    [["--row", "a.md:3"]],
    [["--row", "a.md", "--allowed", "l.json"]],
    [["--row", "a.md:3", "--allowed"]],
    [["--repo", "--allowed"]],
    [["--repo", "--text", "a.md"]],
    [["--repo", "--allowed", "l.json", "more"]],
    [["--text", "a.md", "--allowed", "l.json"]],
    [["out.zip", "--allowed", "l.json"]],
  ])("refuses %j: the list is read for the repo or a row alone", (words) => {
    // Act, Assert
    expect(asked(...words)).toStrictEqual({ is: "wrong" });
  });
});

describe("askedOf, asked for a result (slice-023h)", () => {
  it.each([
    { words: ["--repo", "--allowed", "l.json"], is: "repo" },
    { words: ["--row", "a.md:3", "--allowed", "l.json"], is: "wrong" },
    { words: ["--text", "a.md"], is: "wrong" },
  ])("is $is for $words: the repo's scan alone has one", ({ words, is }) => {
    // Act
    const asks = askedOf(
      words.map((word) => cliWordSchema.parse(word)),
      true,
    );

    // Assert
    expect(asks.is).toBe(is);
  });
});

describe("askedOf, the files given (slice-012a, Design 4)", () => {
  it("reads an export, pending files and text files", () => {
    // Act, Assert
    expect(
      asked("out.zip", "--pending", "p1", "p2", "--text", "a.md", "--text", "b.md"),
    ).toStrictEqual({
      is: "files",
      zip: "out.zip",
      pending: ["p1", "p2"],
      texts: ["a.md", "b.md"],
    });
    expect(asked("--text", "a.md")).toStrictEqual({
      is: "files",
      zip: null,
      pending: [],
      texts: ["a.md"],
    });
  });

  it.each([[[]], [["--text"]], [["--other"]], [["a.zip", "b.zip"]]])("refuses %j", (words) => {
    // Act, Assert
    expect(asked(...words)).toStrictEqual({ is: "wrong" });
  });
});
