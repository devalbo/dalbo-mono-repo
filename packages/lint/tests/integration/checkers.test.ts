import { chmodSync } from "node:fs";
import { join } from "node:path";
import { checkResultSchema, shownWords } from "dalbo-brands";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { type Checker, CHECKERS } from "#src/checkers/checkers.ts";
import { HEAD, ranOver, smallRepo, type SmallRepo, write } from "#tests/helpers/repos/smallRepo.ts";

/**
 * Every checker of the one list, by its real program, over a small repo with something for each to find (slice-023h, Design 6): what it
 * prints with `--json` is the one shape, whichever checker it is, and its exit is what it is without.
 */

/** Each starts a program. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const made = new Map<"repo", SmallRepo>();
/** One small repo for them all, made by whichever asks first. */
const repo = () => {
  const one = made.get("repo") ?? smallRepo();
  made.set("repo", one);
  return one;
};
const checkerOf = (name: "folder-sizes" | "naked-types" | "test-tags"): Checker => {
  const one = CHECKERS.find(({ checker }) => String(checker) === name);
  if (one === undefined) throw new Error(`${name} isn't in the list`);
  return one;
};

describe("each checker of ours", () => {
  it.concurrent.each(CHECKERS)("$checker prints what it counted with --json", async (checker) => {
    // Act
    const { exit, stdout, stderr } = await ranOver(repo(), checker, "--json");

    // Assert
    expect(exit, stderr).toMatch(/^[01]$/u);
    const result = checkResultSchema.parse(JSON.parse(stdout));
    expect(result).toMatchObject({
      checker: checker.checker,
      passed: exit === "0",
      readFrom: { kind: "commit" },
    });
    expect(result.counts.length).toBeGreaterThan(0);
    const pairs = result.counts.map((count) => JSON.stringify([count.of, count.in]));
    expect(new Set(pairs).size).toBe(pairs.length);
  });

  it.concurrent.each(CHECKERS)("$checker ends the same without it", async (checker) => {
    // Act
    const [plain, typed] = await Promise.all([
      ranOver(repo(), checker),
      ranOver(repo(), checker, "--json"),
    ]);

    // Assert
    expect(plain.exit).toBe(typed.exit);
    expect(plain.stdout).not.toContain('"format":1');
  });
});

describe("one checker of ours", () => {
  it("says the commit of the repo it's given, and not of where it's started", async () => {
    // Arrange
    const naked = checkerOf("naked-types");
    const from = tempFolder("dalbo-elsewhere-");
    write(join(from, "another-repo"), shownWords(""));

    // Act
    const { stdout } = await ranOver({ ...repo(), from }, naked, "--json");

    // Assert
    expect(checkResultSchema.parse(JSON.parse(stdout)).commit).toBe(HEAD);
  });

  it.each<Parameters<typeof checkerOf>[0]>(["folder-sizes", "test-tags"])(
    "%s can't look where the files can't be listed, and never passes for having none",
    async (name) => {
      // Arrange
      const git = tempFolder("dalbo-no-list-");
      write(join(git, "git"), shownWords("#!/bin/sh\nexit 128\n"));
      chmodSync(join(git, "git"), 0o755);

      // Act
      const { exit, stdout } = await ranOver({ ...repo(), git }, checkerOf(name));

      // Assert
      expect(exit).toBe("2");
      expect(stdout).not.toContain("✓");
    },
  );

  it("test-tags reads a package's own features, as it does dalbo's", async () => {
    // Arrange
    const tags = checkerOf("test-tags");

    // Act
    const { stdout } = await ranOver(repo(), tags, "--json");

    // Assert
    const { counts } = checkResultSchema.parse(JSON.parse(stdout));
    expect(
      counts.filter((count) => String(count.of) === "TAG_NOT_KNOWN").map((count) => count.in),
    ).toStrictEqual(["docs/dalbo/features/one.feature", "packages/one/tests/features/two.feature"]);
  });
});
