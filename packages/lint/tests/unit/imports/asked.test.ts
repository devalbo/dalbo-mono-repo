import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { fileTextSchema as checkedTextSchema, repoPathSchema } from "dalbo-limits";
import type { Conflicts, InConflict } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";
import { askedOf } from "#src/imports/asked.ts";
import type { Words } from "#tests/helpers/written.ts";

/** What `pnpm imports:by-name --settle` asks of version control (slice-066a). */

const ROOT = filePathSchema.parse("/a/repo");
const sideOf = (path: Words, text: Words) => ({
  path: filePathSchema.parse(path),
  text: fileTextSchema.parse(text),
});
const MOVED: InConflict = {
  file: filePathSchema.parse("packages/a/src/b.ts"),
  versions: {
    base: sideOf("packages/a/src/a.ts", "base"),
    ours: sideOf("packages/a/src/b.ts", "ours"),
    theirs: sideOf("packages/a/src/a.ts", "theirs"),
  },
};
const goneAt = (file: Words): InConflict => ({ file: filePathSchema.parse(file), versions: null });

const conflictsOver = (inConflict: readonly InConflict[] | null) => ({
  inConflict: vi.fn<Conflicts["inConflict"]>(() => Promise.resolve(inConflict)),
  mergedByLine: vi.fn<Conflicts["mergedByLine"]>((_root, { theirs }) =>
    Promise.resolve({ is: "settled", text: theirs }),
  ),
  settled: vi.fn<Conflicts["settled"]>(() => Promise.resolve()),
});

describe("what --settle asks", () => {
  it("is each TypeScript file in conflict, each version by the path it had there, and no other file", async () => {
    // Arrange
    const stopped = conflictsOver([MOVED, goneAt("a.mts"), goneAt("a.json"), goneAt("a.tsx")]);

    // Act
    const each = await askedOf(stopped, ROOT).conflicts();

    // Assert
    expect(each).toStrictEqual([MOVED, goneAt("a.mts")]);
    expect(stopped.inConflict).toHaveBeenCalledExactlyOnceWith(ROOT);
  });

  it("is null where no merge is stopped", async () => {
    // Act
    const each = await askedOf(conflictsOver(null), ROOT).conflicts();

    // Assert
    expect(each).toBeNull();
  });

  it("is the three merged in that repo, each as what it is, and a file said to be settled there", async () => {
    // Arrange
    const stopped = conflictsOver([]);
    const ours = checkedTextSchema.parse("ours");
    const base = checkedTextSchema.parse("base");
    const theirs = checkedTextSchema.parse("theirs");
    const { mergeFile, add } = askedOf(stopped, ROOT);

    // Act
    const merged = await mergeFile(ours, base, theirs);
    await add(repoPathSchema.parse("a.ts"));

    // Assert
    expect(merged).toStrictEqual({ is: "settled", text: "theirs" });
    expect(stopped.mergedByLine).toHaveBeenCalledExactlyOnceWith(ROOT, { ours, base, theirs });
    expect(stopped.settled).toHaveBeenCalledExactlyOnceWith(ROOT, "a.ts");
  });
});
