import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { CHECKERS } from "#src/checkers/checkers.ts";
import { type LintList, lintListSchema } from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import { ranOver, REPO, smallRepo, type SmallRepo, write } from "#tests/helpers/smallRepo.ts";

/**
 * lint-counts by its real program and the real oxlint, over a small repo with a list of its own (slice-023b1, Validation): one more than its
 * row fails, one fewer says to lower it, and nothing that would bring a count down with no code better gets by.
 */

/** Each starts programs. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS, hookTimeout: PROGRAM_LIMIT_MS });

const LIST = "lint-counts.approved.json";
const FOUR = "packages/one/src/four.ts";
const DAILIES = "oxlint.dailies.config.ts";
const from = (path: ReturnType<typeof join>) => JSON.stringify(join(REPO, path));

/** The check's config there: every design rule its list has no row for is an error, as this repo's own are. */
const CHECKS = `import { readFileSync } from "node:fs";
import { DAILY_RULES } from ${from("packages/lint/src/lintCounts/dailyRules.ts")};
import { DAILY_LINT_PLUGINS, heldAtNone } from ${from("packages/lint/src/lintCounts/dailyLint.ts")};
const { rows } = JSON.parse(readFileSync(new URL("${LIST}", import.meta.url), "utf8"));
const listed = new Set(["closed-sets/no-unexplained-as-const", ...rows.map(({ rule }) => rule)]);
export default { jsPlugins: DAILY_LINT_PLUGINS, overrides: heldAtNone(DAILY_RULES.filter(({ rule, mark }) => mark === "design" && !listed.has(rule)).map(({ rule }) => rule)) };
`;

const [LINT_COUNTS] = CHECKERS.filter(({ checker }) => String(checker) === "lint-counts");
const run = async (repo: SmallRepo, ...words: readonly ReturnType<typeof join>[]) => {
  if (LINT_COUNTS === undefined) throw new Error("lint-counts isn't in the list");
  const { exit, stdout } = await ranOver(repo, LINT_COUNTS, ...words);
  return { exit, lines: stdout.trimEnd().split("\n") };
};

const listIn = ({ root }: SmallRepo): LintList =>
  lintListSchema.parse(JSON.parse(readFileSync(join(root, LIST), "utf8")));
const put = ({ root }: SmallRepo, path: ReturnType<typeof join>, text: ReturnType<typeof join>) => {
  write(join(root, path), shownWords(text));
};
/** The small repo's settings, with something changed in them. */
const settings = (change: ReturnType<typeof join>) =>
  `import config from ${from(DAILIES)};\nexport default { ...config, ${change} };\n`;

const NONE = {
  approvedBy: "nobody: a test",
  measured: { designRules: {}, countedBySmell: {}, leftOut: [] },
  rows: [],
};
/** The list of a small repo as it's made, once: each test has a repo of its own with it. */
const made = new Map<"list", ReturnType<typeof join>>();
beforeAll(async () => {
  const small = smallRepo();
  put(small, "oxlint.config.ts", CHECKS);
  // The config reads the list, so there's one with no rows until it's made.
  put(small, LIST, JSON.stringify(NONE));
  await run(small, "--today", "--raise", "--approved-by", "nobody: a test");
  made.set("list", readFileSync(join(small.root, LIST), "utf8"));
});
const listed = (): SmallRepo => {
  const small = smallRepo();
  put(small, "oxlint.config.ts", CHECKS);
  put(small, LIST, made.get("list") ?? "");
  return small;
};

/** What `format` would say of the list as it was written: 0 where nothing would change. */
const formatted = ({ root }: SmallRepo) =>
  spawnSync(join(REPO, "node_modules", ".bin", "oxfmt"), ["--check", LIST], { cwd: root }).status;

describe("lint-counts over a small repo", () => {
  it.concurrent("passes at its list, each rule with a row, an error, or named with the smell that counts it", async () => {
    // Arrange
    const repo = listed();

    // Act
    const { exit, lines } = await run(repo);

    // Assert
    expect(lines).toStrictEqual([expect.stringMatching(/^lint-counts ✓: \d+ finds, each count/u)]);
    expect(exit).toBe("0");
    expect(listIn(repo).rows).toContainEqual(
      expect.objectContaining({ rule: "eslint/max-params", package: "packages/one", part: "src" }),
    );
  });

  it.concurrent("fails with one more than its row, naming the place, and the count there was", async () => {
    // Arrange
    const repo = listed();
    put(repo, "packages/one/src/more.ts", readFileSync(join(repo.root, FOUR), "utf8"));

    // Act
    const { exit, lines } = await run(repo);

    // Assert
    expect(exit).toBe("1");
    expect(lines).toContain(`✗ packages/one src: eslint/max-params: 2, past the 1 ${LIST} allows`);
    expect(lines).toContain("    packages/one/src/more.ts:1");
  });
});

describe("lint-counts, brought down", () => {
  it.concurrent("says to take a row out with one fewer, and --today does, saying the rule is to be held at none", async () => {
    // Arrange
    const repo = listed();
    put(repo, FOUR, "export const four = 4;\n");

    // Act
    const checked = await run(repo);
    const lowered = await run(repo, "--today");

    // Assert
    expect(checked.exit).toBe("1");
    expect(checked.lines).toContain(
      `✗ ${LIST} allows packages/one src: eslint/max-params 1, and there's none: take its row out`,
    );
    expect(lowered.exit).toBe("0");
    expect(lowered.lines.join("\n")).toContain("✗ eslint/max-params has come to none");
    expect(formatted(repo)).toBe(0);
    expect(listIn(repo).rows.map(({ rule }) => String(rule))).not.toContain("eslint/max-params");
  });
});

describe("lint-counts, where a count would come down with no code better", () => {
  it.concurrent.each([
    [
      "a rule is loosened for some files alone",
      `overrides: [...config.overrides, { files: ["packages/one/**"], rules: { "eslint/max-params": ["warn", { max: 9 }] } }]`,
      "design rule eslint/max-params",
    ],
    [
      "a folder is left out",
      `ignorePatterns: [...config.ignorePatterns, "/packages/one/src"]`,
      "/packages/one/src is left out",
    ],
  ])("refuses it, and won't write it unasked, where %s", async (_what, change, why) => {
    // Arrange
    const repo = listed();
    const before = listIn(repo);
    put(repo, DAILIES, settings(change));

    // Act
    const checked = await run(repo);
    const asked = await run(repo, "--today");

    // Assert
    expect([checked.exit, asked.exit]).toStrictEqual(["1", "1"]);
    expect(checked.lines.join("\n")).toContain(`measured otherwise: ${why}`);
    expect(asked.lines.join("\n")).toContain(`measured otherwise: ${why}`);
    expect(listIn(repo)).toStrictEqual(before);
  });
});

describe("lint-counts, where oxlint would look at less", () => {
  it.concurrent("counts all the same with an ignore file oxlint would read by itself", async () => {
    // Arrange
    const repo = listed();
    put(repo, ".eslintignore", "packages/one/src\n");

    // Act
    const { exit } = await run(repo);

    // Assert
    expect(exit).toBe("0");
  });

  it.concurrent("couldn't look, and says so, where a rule of the list isn't run", async () => {
    // Arrange
    const repo = listed();
    put(repo, DAILIES, settings(`rules: { ...config.rules, "import/no-cycle": "off" }`));

    // Act
    const { exit } = await run(repo);

    // Assert
    expect(exit).toBe("2");
  });
});
