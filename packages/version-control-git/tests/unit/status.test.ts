import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  type ChangedFile,
  changedFileSchema,
  checkpointPathSchema,
  programSaidSchema,
} from "dalbo-version-control";
import { changedAmong, pickedOf, statusOf } from "#src/checkpoints/status.ts";

/** slice-033b: git's list of what's changed, read, and what of it a checkpoint takes. */

const output = (...entries: readonly z.input<typeof programSaidSchema>[]) =>
  programSaidSchema.parse(entries.map((entry) => `${entry}\0`).join(""));
const HASHES = `100644 100644 100644 ${"a".repeat(40)} ${"b".repeat(40)}`;
const change = (xy: ".M" | "M." | "D.", name: z.input<typeof changedFileSchema>) =>
  `1 ${xy} N... ${HASHES} ${name}`;
const files = (...names: readonly z.input<typeof changedFileSchema>[]): readonly ChangedFile[] =>
  names.map((name) => changedFileSchema.parse(name));
const paths = (...names: readonly z.input<typeof checkpointPathSchema>[]) =>
  names.map((name) => checkpointPathSchema.parse(name));

describe("git's status, read", () => {
  it("is the branch, what's staged, and all that's changed, by byte", () => {
    // Act
    const read = statusOf(
      output(
        `# branch.oid ${"c".repeat(40)}`,
        "# branch.head records",
        "# branch.upstream origin/records",
        "# branch.ab +1 -0",
        change(".M", "z.md"),
        change("M.", "staged.md"),
        change("D.", "a removed one.md"),
        `u UU N... 100644 100644 100644 100644 ${"a".repeat(40)} ${"b".repeat(40)} ${"c".repeat(40)} both.md`,
        "? new.md",
      ),
    );

    // Assert
    expect(read).toStrictEqual({
      branch: "records",
      staged: ["a removed one.md", "both.md", "staged.md"],
      changed: ["a removed one.md", "both.md", "new.md", "staged.md", "z.md"],
    });
  });

  it("has no branch when none is checked out, or none is said, and nothing changed in a clean repo", () => {
    // Arrange
    const none = { branch: null, staged: [], changed: [] };

    // Act, Assert
    expect(statusOf(output("# branch.head (detached)"))).toStrictEqual(none);
    expect(statusOf(output())).toStrictEqual(none);
  });

  it("takes a name as it is: spaces, a line break, U+2028, an accent", () => {
    // Arrange
    const odd = ["two  spaces.md", "a\nline.md", "a\u2028b.md", "é.md"];

    // Act
    const read = statusOf(output(...odd.map((name) => `? ${name}`)));

    // Assert
    expect(new Set(read.changed)).toStrictEqual(new Set(odd));
  });
});

const notA = (name: ChangedFile) => name !== "docs/a.md";

describe("what a checkpoint takes of what's changed", () => {
  const CHANGED = files("docs/a.md", "docs/b/c.md", "docs2/d.md", "e.md");

  it("is each path asked for that has a change, a folder by what's in it, each once", () => {
    // Act, Assert
    expect(
      changedAmong(CHANGED, paths("e.md", "docs", "docs", "docs/b", "doc", "none.md")),
    ).toStrictEqual(["docs", "docs/b", "e.md"]);
  });

  it("is each file under a path asked for, that may be, each once", () => {
    // Act, Assert
    expect(pickedOf(CHANGED, paths("docs", "docs/b/c.md", "e.md"), notA)).toStrictEqual([
      "docs/b/c.md",
      "e.md",
    ]);
    expect(pickedOf(CHANGED, [], () => true)).toStrictEqual([]);
  });
});
