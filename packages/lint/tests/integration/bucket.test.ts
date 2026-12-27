import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { repoPathSchema } from "dalbo-limits";
import { type Checker, CHECKERS } from "#src/checkers/checkers.ts";
import { ranOver, REPO, smallRepo, type SmallRepo, write } from "#tests/helpers/smallRepo.ts";

/**
 * What a check finds, counted for later (slice-023k, Validation), by the real programs and the real oxlint over a small repo: a scenario's
 * steps and a message given to `expect` fail nothing and are said; the nearest thing to each fails as it did. By cl-rv1, from the plan.
 */

/** Each starts programs. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS, hookTimeout: PROGRAM_LIMIT_MS });

const LIST = "lint-counts.approved.json";
const STEPS = "packages/one/tests/features/one.steps.ts";
const HELD = "packages/one/tests/unit/held.test.ts";
const STEP_NAMES = ["Given", "When", "Then", "Before", "After"];
const WORDS = "nobody: a test";
const by = (rule: ShownWords, letBy: object) => ({ rule, letBy, why: WORDS, approvedBy: WORDS });
const FOR_LATER = [
  by(shownWords("eslint/new-cap"), { capIsNewExceptions: STEP_NAMES }),
  by(shownWords("vitest/require-hook"), { allowedFunctionCalls: STEP_NAMES }),
  by(shownWords("vitest/no-standalone-expect"), { additionalTestBlockFunctions: STEP_NAMES }),
  by(shownWords("vitest/valid-expect"), { maxArgs: 2 }),
];

/** Two steps, and a message worked out: one that's a plain string, the rule lets by already. */
const A_STEP_FILE = `import { Given, Then } from "quickpickle";
import { expect } from "vitest";

const words = ["what", "it means"];
Given("one", () => 1);
Then("two", () => {
  expect(1, words.join(" ")).toBe(1);
});
`;
/** The nearest thing to each: ours with a capital, a call that's no step, an \`expect\` outside both, three arguments. Line 8 has one of each kind. */
const HELD_FILE = `import { Given } from "quickpickle";
import { expect, it } from "vitest";
import { Shout, tester } from "#src/shout.ts";

const words = ["what", "it means"];
Shout("one");
tester.run("two");
Given("three", () => 1); Shout("four");
expect(1).toBe(1);
it("five", () => {
  expect(1, words.join(" "), 3).toBe(1);
});
`;

const [LINT_COUNTS] = CHECKERS.filter(({ checker }) => String(checker) === "lint-counts");
const ran = async (
  repo: SmallRepo,
  change: Partial<Checker>,
  ...words: readonly ReturnType<typeof join>[]
) => {
  if (LINT_COUNTS === undefined) throw new Error("lint-counts isn't in the list");
  const { exit, stdout, stderr } = await ranOver(repo, { ...LINT_COUNTS, ...change }, ...words);
  return { exit, said: `${stdout}${stderr}` };
};
const program = repoPathSchema.parse("packages/lint/bin/countsForLater.ts");
const lintCounts = (repo: SmallRepo, ...words: readonly ReturnType<typeof join>[]) =>
  ran(repo, {}, ...words);
const forLater = (repo: SmallRepo, ...words: readonly ReturnType<typeof join>[]) =>
  ran(repo, { program, args: [] }, ...words);

const rowsOf = z.looseObject({
  measured: z.looseObject({ forLater: z.array(z.json()) }),
  rows: z.array(z.looseObject({ rule: z.string(), part: z.string(), most: z.number() })),
});
const listIn = ({ root }: SmallRepo) =>
  rowsOf.parse(JSON.parse(readFileSync(join(root, LIST), "utf8")));
const put = ({ root }: SmallRepo, path: ReturnType<typeof join>, text: ReturnType<typeof join>) => {
  write(join(root, path), shownWords(text));
};
const listWith = (forLaterNow: readonly object[]) =>
  JSON.stringify({
    approvedBy: WORDS,
    measured: { designRules: {}, countedBySmell: {}, leftOut: [], forLater: forLaterNow },
    rows: [],
  });
/** Every design rule but those with a row, an error: as this repo's own config has them. */
const from = (path: ReturnType<typeof join>) => JSON.stringify(join(REPO, path));
const CHECKS = `import { readFileSync } from "node:fs";
import { DAILY_RULES } from ${from("packages/lint/src/lintCounts/dailyRules.ts")};
import { DAILY_LINT_PLUGINS, heldAtNone } from ${from("packages/lint/src/lintCounts/dailyLint.ts")};
const { rows } = JSON.parse(readFileSync(new URL("${LIST}", import.meta.url), "utf8"));
const listed = new Set(["closed-sets/no-unexplained-as-const", ...rows.map(({ rule }) => rule)]);
export default { jsPlugins: DAILY_LINT_PLUGINS, overrides: heldAtNone(DAILY_RULES.filter(({ rule, mark }) => mark === "design" && !listed.has(rule)).map(({ rule }) => rule)) };
`;

const made = new Map<"list", ReturnType<typeof join>>();
const seeded = (
  list: ReturnType<typeof join>,
  files: Partial<Record<typeof STEPS | typeof HELD, typeof A_STEP_FILE | typeof HELD_FILE>>,
) => {
  const small = smallRepo();
  put(small, "oxlint.config.ts", CHECKS);
  put(small, LIST, list);
  for (const [path, text] of Object.entries(files)) put(small, path, text);
  return small;
};
/** The small repo with the held file, and its list at that. */
const listed = () => seeded(made.get("list") ?? "", { [HELD]: HELD_FILE });
beforeAll(async () => {
  const small = seeded(listWith(FOR_LATER), { [HELD]: HELD_FILE });
  const { said } = await lintCounts(small, "--today", "--raise", "--approved-by", WORDS);
  made.set("list", readFileSync(join(small.root, LIST), "utf8"));
  expect(listIn(small).measured.forLater, said).toHaveLength(4);
});

const heldIn = (repo: SmallRepo) =>
  Object.fromEntries(
    listIn(repo)
      .rows.filter(({ rule }) => FOR_LATER.some((one) => String(one.rule) === rule))
      .map(({ rule, most }) => [rule, most]),
  );
const jsonSchema = z.looseObject({
  counts: z.array(
    z.looseObject({ rule: z.string(), count: z.number(), needsApproval: z.boolean() }),
  ),
});
/** Each count of the four by its name in \`--json\`, its files' added up. */
const countsIn = async (repo: SmallRepo) => {
  const { said } = await lintCounts(repo, "--json");
  const { counts } = jsonSchema.parse(JSON.parse(said));
  const four = counts.filter(({ rule }) =>
    FOR_LATER.some((one) => rule.replace("for-later/", "") === String(one.rule)),
  );
  const names = [...new Set(four.map(({ rule }) => rule))].toSorted();
  return {
    four,
    totals: Object.fromEntries(
      names.map((name) => [
        name,
        four.filter(({ rule }) => rule === name).reduce((sum, { count }) => sum + count, 0),
      ]),
    ),
  };
};

describe("a rule some of whose finds are for later", () => {
  it.concurrent("holds the nearest thing to each it lets by, one line having both kinds", () => {
    // Act
    const held = heldIn(listed());

    // Assert
    expect(held).toStrictEqual({
      "eslint/new-cap": 2,
      "vitest/no-standalone-expect": 1,
      "vitest/require-hook": 4,
      "vitest/valid-expect": 1,
    });
  });

  it.concurrent("lets a new step, an expect in one and a message by, the list as it was", async () => {
    // Arrange
    const repo = listed();
    put(repo, STEPS, A_STEP_FILE);

    // Act
    const { exit, said } = await lintCounts(repo);

    // Assert
    expect(exit, said).toBe("0");
    expect(said).toMatch(/\b8\b[^\n]* for later[^\n]*counts:for-later/u);
  });

  it.concurrent.each([
    ["a function of ours with a capital", 'Shout("six");', "eslint/new-cap: 3, past the 2"],
    ["a call that's no step", 'tester.run("six");', "vitest/require-hook: 5, past the 4"],
    ["an expect in neither", "expect(2).toBe(2);", "vitest/no-standalone-expect: 2, past the 1"],
    [
      "an expect with three arguments",
      'it("six", () => { expect(1, words.join(" "), 3).toBe(1); });',
      "vitest/valid-expect: 2, past the 1",
    ],
  ])("fails with %s more", async (_what, line, why) => {
    // Arrange
    const repo = listed();
    put(repo, HELD, `${HELD_FILE}${line}\n`);

    // Act
    const { exit, said } = await lintCounts(repo);

    // Assert
    expect(exit).toBe("1");
    expect(said).toContain(why);
  });
});

describe("the two, held and for later", () => {
  it.concurrent("make what the rules find with nothing for later, each by its name in --json", async () => {
    // Arrange
    const repo = listed();
    const plain = seeded(listWith([]), { [HELD]: HELD_FILE, [STEPS]: A_STEP_FILE });
    put(repo, STEPS, A_STEP_FILE);

    // Act
    const parted = await countsIn(repo);
    const whole = await countsIn(plain);

    // Assert
    expect(parted.totals).toStrictEqual({
      "eslint/new-cap": 2,
      "for-later/eslint/new-cap": 3,
      "for-later/vitest/no-standalone-expect": 1,
      "for-later/vitest/require-hook": 3,
      "for-later/vitest/valid-expect": 1,
      "vitest/no-standalone-expect": 1,
      "vitest/require-hook": 4,
      "vitest/valid-expect": 1,
    });
    expect(whole.totals).toStrictEqual({
      "eslint/new-cap": 5,
      "vitest/no-standalone-expect": 2,
      "vitest/require-hook": 7,
      "vitest/valid-expect": 2,
    });
    expect(
      parted.four
        .filter(({ rule }) => rule.startsWith("for-later/"))
        .map((one) => one.needsApproval),
    ).not.toContain(true);
  });
});

describe("the list's rules for later", () => {
  it.concurrent.each([
    ["one put in", FOR_LATER],
    [
      "an option widened",
      [
        by(shownWords("eslint/new-cap"), { capIsNewExceptions: [...STEP_NAMES, "Shout"] }),
        ...FOR_LATER.slice(1),
      ],
    ],
  ])("name who approved each: %s with nobody's words is refused", async (_what, after) => {
    // Arrange
    const repo = listed();
    const list = listIn(repo);
    const unsigned = after.map(({ approvedBy: _none, ...rest }) => rest);
    put(
      repo,
      LIST,
      JSON.stringify({ ...list, measured: { ...list.measured, forLater: unsigned } }),
    );

    // Act
    const { exit, said } = await lintCounts(repo);

    // Assert
    expect(exit).toBe("2");
    expect(said).toContain("approvedBy");
  });
});

describe("counts:for-later", () => {
  it.concurrent("says how many, by which rule, the most first, in which files, and why", async () => {
    // Arrange
    const repo = listed();
    put(repo, STEPS, A_STEP_FILE);

    // Act
    const { exit, said } = await forLater(repo);

    // Assert
    expect(exit, said).toBe("0");
    expect(said).toContain(STEPS);
    expect(said).toContain(HELD);
    expect(said).toContain(WORDS);
    expect(said.indexOf("eslint/new-cap")).toBeLessThan(said.indexOf("vitest/valid-expect"));
  });

  it.concurrent("gives one rule's lines with --of, and no other rule's", async () => {
    // Arrange
    const repo = listed();
    put(repo, STEPS, A_STEP_FILE);

    // Act
    const { exit, said } = await forLater(repo, "--of", "vitest/valid-expect");

    // Assert
    expect(exit, said).toBe("0");
    expect(said).toContain(`${STEPS}:7`);
    expect(said).not.toContain("eslint/new-cap");
  });
});
