import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { dalboAt, freshFolder } from "#tests/helpers/realDalbo.ts";

/** The checks' own programs that go by what git says has changed, over a git that fails: they say so, and never go on as if nothing had (slice-057o). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..", "..");

/** A git that says a commit to each question, but the one whose words have `FAILS_AT`; with none said, it fails at all. */
const GIT = `#!/bin/sh
case "$*" in *"$FAILS_AT"*) echo "fatal: it broke" >&2; exit 128 ;; esac
echo ${"b".repeat(40)}
`;
const QUICK = "vitest-preset/bin/quick.ts";
const TESTS_KEPT = "dalbo/tests/tags/testsKept.ts";

describe("a program that goes by what git says, over a git that fails", () => {
  it.each([
    [QUICK, "", /^quick: git .+ failed \(exit 128\): fatal: it broke\n$/u],
    [QUICK, "merge-base", /^quick: git .*merge-base .+ failed \(exit 128\): fatal: it broke\n$/u],
    [QUICK, "diff", /^quick: git .*diff.* failed \(exit 128\): fatal: it broke\n$/u],
    [TESTS_KEPT, "", /^tests-kept: git .+ failed \(exit 128\): fatal: it broke\n$/u],
    [TESTS_KEPT, "diff", /^tests-kept: git .*diff.* failed \(exit 128\): fatal: it broke\n$/u],
    [
      "dalbo/tests/tags/testTags.ts",
      "",
      /^✗ test-tags couldn't look: git .+ failed \(exit 128\): fatal: it broke\n$/u,
    ],
  ])("%s ends 2 where it fails at '%s', in git's words alone", async (program, failsAt, words) => {
    // Arrange
    const folder = await freshFolder();
    const git = join(folder, "git");
    mkdirSync(git);
    writeFileSync(join(git, "git"), GIT);
    chmodSync(join(git, "git"), 0o755);
    const { PATH = "" } = process.env;
    const vars = { HOME: folder, PATH: [git, PATH].join(delimiter), FAILS_AT: failsAt };

    // Act
    const run = await dalboAt(filePathSchema.parse(join(PACKAGES, program)), folder, [], vars);

    // Assert
    expect(run.code).toBe(2);
    expect(`${run.stdout}${run.stderr}`).toMatch(words);
  });
});
