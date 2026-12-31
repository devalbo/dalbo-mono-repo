import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { buildSchema } from "#src/workspace/shipped/build.contract.ts";
import { archivedAt } from "#src/workspace/shipped/made.ts";
import { versionLine } from "#src/workspace/shipped/version.ts";

/** slice-078: dalbo built from GitHub's archive, which has no git to ask its commit of. */

const COMMIT = "a".repeat(40);
const PACKAGE = join(import.meta.dirname, "..", "..", "..", "..");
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
