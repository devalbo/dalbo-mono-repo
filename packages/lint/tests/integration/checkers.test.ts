import { join } from "node:path";
import { checkResultSchema, shownWords } from "dalbo-brands";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { CHECKERS } from "#src/checkers/checkers.ts";
import { HEAD, ranOver, smallRepo, type SmallRepo, write } from "#tests/helpers/repos/smallRepo.ts";

/**
 * Every checker of the one list, by its real program, over a small repo with something for each to find (slice-023h, Design 6): what it
 * prints with `--json` is the one shape, whichever checker it is, and its exit is what it is without.
 */

/** Each starts a program. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS, hookTimeout: PROGRAM_LIMIT_MS });

const made = new Map<"repo", SmallRepo>();
const repo = () => made.get("repo") ?? smallRepo();
beforeAll(() => {
  made.set("repo", smallRepo());
});

describe("each checker of ours", () => {
  it.concurrent.each(CHECKERS)("$checker prints what it counted with --json", async (checker) => {
    // Act
    const { exit, stdout, stderr } = await ranOver(repo(), checker, "--json");

    // Assert
    expect(exit, stderr).toMatch(/^[01]$/u);
    const result = checkResultSchema.parse(JSON.parse(stdout));
    expect(result.checker).toBe(checker.checker);
    expect(result.passed).toBe(exit === "0");
    expect(result.readFrom).toStrictEqual({ kind: "commit" });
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
    const [naked] = CHECKERS.filter(({ checker }) => String(checker) === "naked-types");
    if (naked === undefined) throw new Error("naked-types isn't in the list");
    const from = tempFolder("dalbo-elsewhere-");
    write(join(from, "another-repo"), shownWords(""));

    // Act
    const { stdout } = await ranOver({ ...repo(), from }, naked, "--json");

    // Assert
    expect(checkResultSchema.parse(JSON.parse(stdout)).commit).toBe(HEAD);
  });

  it("test-tags reads a package's own features, as it does dalbo's", async () => {
    // Arrange
    const [tags] = CHECKERS.filter(({ checker }) => String(checker) === "test-tags");
    if (tags === undefined) throw new Error("test-tags isn't in the list");

    // Act
    const { stdout } = await ranOver(repo(), tags, "--json");

    // Assert
    const { counts } = checkResultSchema.parse(JSON.parse(stdout));
    expect(
      counts.filter((count) => String(count.of) === "TAG_NOT_KNOWN").map((count) => count.in),
    ).toStrictEqual(["docs/dalbo/features/one.feature", "packages/one/tests/features/two.feature"]);
  });
});
