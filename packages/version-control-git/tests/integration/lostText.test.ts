import { rmSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { failureOf } from "dalbo-version-control/shared-test";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { gitAsks } from "#tests/helpers/real/asks.ts";
import { newPlace } from "#tests/helpers/real/place.ts";
import { commits, newRepo, writes } from "#tests/helpers/real/repo.ts";

/** A real repo that's damaged: git still lists a file, and has no text for it (slice-057o). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("a repo that has lost one file's text", () => {
  it("fails for that file, and never says it wasn't there", async () => {
    // Arrange
    const repo = await newRepo(newPlace(), "repo");
    writes(repo, "lib/a.txt", "a\n");
    const at = await commits(repo, "a file");
    const blob = await repo.git("rev-parse", `${at}:lib/a.txt`);
    rmSync(join(repo.folder, ".git", "objects", blob.slice(0, 2), blob.slice(2)));
    const { history } = gitAsks(repo.place.startsWith({}));
    const [folder, file] = [filePathSchema.parse("lib"), filePathSchema.parse("lib/a.txt")];

    // Act
    const files = await failureOf(history.filesAt(repo.folder, at, folder));
    const texts = await failureOf(history.textsAt(repo.folder, at, [file]));

    // Assert
    expect(files).toBe("git cat-file: no blob for lib/a.txt");
    expect(texts).toBe("git cat-file: no blob for lib/a.txt");
  });
});
