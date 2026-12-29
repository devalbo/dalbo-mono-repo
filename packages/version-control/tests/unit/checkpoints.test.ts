import { checkpointPathSchema, checkpointSubjectSchema } from "dalbo-version-control";
import { describe, expect, it } from "vitest";

/** What a checkpoint takes for a path, and for its one line (slice-033b). */

describe("a checkpoint's path", () => {
  it.each([
    ["docs/a.md", "docs/a.md"],
    ["docs/", "docs"],
    ["a b/é.md", "a b/é.md"],
  ])("is taken: %j as %j", (written, path) => {
    // Act
    const read = checkpointPathSchema.safeParse(written);

    // Assert
    expect(read.data).toBe(path);
  });

  it.each(["", "/", "/docs", "docs//a.md", "./docs", "docs/../a.md", ".git/config", "a\nb.md"])(
    "is refused: %j",
    (written) => {
      // Act
      const read = checkpointPathSchema.safeParse(written);

      // Assert
      expect(read.success).toBe(false);
    },
  );
});

describe("a checkpoint's subject", () => {
  it("is one line, with nothing round it", () => {
    // Act
    const read = checkpointSubjectSchema.safeParse("  records: a line ");

    // Assert
    expect(read.data).toBe("records: a line");
  });

  it.each(["", "   ", "one\ntwo", "one\u2028two"])("is refused: %j", (written) => {
    // Act
    const read = checkpointSubjectSchema.safeParse(written);

    // Assert
    expect(read.success).toBe(false);
  });
});
