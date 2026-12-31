import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { dalboAt, freshFolder } from "#tests/helpers/realDalbo.ts";

/** The checks' own programs that go by what git says has changed, over a git that fails: they say so, and never go on as if nothing had (slice-057o). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..", "..");

describe("a program that goes by what's changed, over a git that fails", () => {
  it.each([
    ["vitest-preset/bin/quick.ts", /^quick: git .+ failed \(exit 128\): fatal: it broke\n$/u],
    [
      "dalbo/tests/tags/testsKept.ts",
      /^tests-kept: git .+ failed \(exit 128\): fatal: it broke\n$/u,
    ],
  ])("%s ends 2, in git's words alone", async (program, words) => {
    // Arrange
    const folder = await freshFolder();
    const git = join(folder, "git");
    mkdirSync(git);
    writeFileSync(join(git, "git"), '#!/bin/sh\necho "fatal: it broke" >&2\nexit 128\n');
    chmodSync(join(git, "git"), 0o755);
    const { PATH = "" } = process.env;
    const vars = { HOME: folder, PATH: [git, PATH].join(delimiter) };

    // Act
    const run = await dalboAt(filePathSchema.parse(join(PACKAGES, program)), folder, [], vars);

    // Assert
    expect(run.code).toBe(2);
    expect(`${run.stdout}${run.stderr}`).toMatch(words);
  });
});
