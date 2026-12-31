import { readFileSync } from "node:fs";
import { join } from "node:path";
import { commitSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { buildSchema } from "#src/workspace/shipped/build.contract.ts";
import { archivedAt, saysCommit } from "#src/workspace/shipped/made.ts";
import { versionLine } from "#src/workspace/shipped/version.ts";

/** slice-078: dalbo built from GitHub's archive, which has no git to ask its commit of. */

const COMMIT = "a".repeat(40);
const PACKAGE = join(import.meta.dirname, "..", "..", "..", "..");
/** Git's top folder where dalbo is built, null in no checkout. */
type Top = z.input<typeof filePathSchema> | null;
const keptAs = (...path: Parameters<typeof join>) =>
  fileTextSchema.parse(readFileSync(join(PACKAGE, ...path), "utf8"));

describe("an archive's commit", { tags: ["slice:078"] }, () => {
  it.for<[z.input<typeof fileTextSchema>, typeof COMMIT | null]>([
    [`${COMMIT}\n`, COMMIT],
    ["$Format:%H$\n", null],
    [`${COMMIT.slice(1)}\n`, null],
    ["", null],
  ])("is read from %j: %s", ([text, commit]) => {
    // Act, Assert
    expect(archivedAt(fileTextSchema.parse(text))).toBe(commit);
  });

  it("is left for git to write, in the file it's told to", () => {
    // Act, Assert
    expect(keptAs("archived.txt")).toBe("$Format:%H$\n");
    expect(keptAs("..", "..", ".gitattributes")).toContain(
      "/packages/dalbo/archived.txt export-subst\n",
    );
  });

  it("is what its version says", () => {
    // Arrange
    const build = buildSchema.parse({
      builtAt: "2026-12-31T15:00:00.000Z",
      commit: COMMIT,
      from: "archived",
      content: "c".repeat(64),
      files: 1,
    });

    // Act, Assert
    expect(versionLine({ kind: "built", build })).toContain(`from ${COMMIT}, as an archive of it;`);
  });
});

describe("who says which commit is built", { tags: ["slice:078"] }, () => {
  it.for<
    [z.input<typeof fileTextSchema>, typeof COMMIT | null, Top, ReturnType<typeof saysCommit>["is"]]
  >([
    ["an archive's, with no git round it", COMMIT, null, "archive"],
    ["an archive's, in somebody's own repo", COMMIT, "/theirs", "archive"],
    ["filled in, in this repo's checkout", COMMIT, "/repo", "filled-in-here"],
    ["not filled in, in this repo's checkout", null, "/repo", "checkout"],
    ["not filled in, in somebody's own repo", null, "/theirs", "nobody"],
    ["not filled in, with no git round it", null, null, "nobody"],
  ])("is the archive, or git in its own checkout, never both: %s", ([, archived, top, is]) => {
    // Act
    const says = saysCommit(
      commitSchema.nullable().parse(archived),
      filePathSchema.nullable().parse(top),
      filePathSchema.parse("/repo"),
    );

    // Assert
    expect(says.is).toBe(is);
  });
});
