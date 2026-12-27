import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import {
  BUCKETED,
  codeSmells,
  countedIn,
  forLater,
  HELD,
  HELD_FILE,
  lintCounts,
  listed,
  listWith,
  put,
  repoWith,
  SMELLS_LIST,
  STEP_FILE,
  STEP_NAMES,
  STEPS,
  withSteps,
  WORDS,
} from "./bucketScene.ts";

/**
 * What a check finds, counted for later (slice-023k, Validation), by the real programs and the real oxlint over a small repo: a scenario's
 * steps and a message given to `expect` fail nothing and are said; the nearest thing to each fails as it did. By cl-rv1, from the plan.
 */

/** Each starts programs. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS, hookTimeout: PROGRAM_LIMIT_MS });

describe("a rule some of whose finds are for later", () => {
  it.concurrent("lets a new step, an expect in one and a message by, and says how many", async () => {
    // Arrange
    const repo = await withSteps();

    // Act
    const checked = await lintCounts(repo);

    // Assert
    expect(checked.said).toMatch(/\b8\b[^\n]* for later[^\n]*counts:for-later/u);
    expect(checked.exit).toBe("0");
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
    const repo = await listed();
    put(repo, HELD, `${HELD_FILE}${line}\n`);

    // Act
    const checked = await lintCounts(repo);

    // Assert
    expect(checked.said).toContain(why);
    expect(checked.exit).toBe("1");
  });
});

describe("the two, held and for later", () => {
  it.concurrent("make what the rules find with none for later, each by its name, and only the held ask", async () => {
    // Arrange
    const plain = repoWith(listWith("[]"));
    put(plain, STEPS, STEP_FILE);
    const steps = await withSteps();

    // Act
    const parted = await countedIn(steps);
    const whole = await countedIn(plain);

    // Assert: line 8 of the held file has one of each, by new-cap and by require-hook.
    expect(parted.many).toStrictEqual({
      "eslint/new-cap": 2,
      "for-later/eslint/new-cap": 3,
      "for-later/vitest/no-standalone-expect": 1,
      "for-later/vitest/require-hook": 3,
      "for-later/vitest/valid-expect": 1,
      "vitest/no-standalone-expect": 1,
      "vitest/require-hook": 4,
      "vitest/valid-expect": 1,
    });
    expect(whole.many).toMatchObject({
      "eslint/new-cap": 5,
      "for-later/eslint/new-cap": 0,
      "vitest/no-standalone-expect": 2,
      "vitest/require-hook": 7,
      "vitest/valid-expect": 2,
    });
    expect(parted.asking).toStrictEqual(BUCKETED.map(({ rule }) => rule).toSorted());
  });
});

describe("the list's rules for later", () => {
  const [first, ...others] = BUCKETED;
  const newCap = { ...first };
  const misspelt = { ...newCap, letBy: { capIsNewException: STEP_NAMES } };
  const widened = { ...first, letBy: { capIsNewExceptions: [...STEP_NAMES, "Shout"] } };
  it.concurrent.each([
    ["one put in with nobody's words", JSON.stringify([{ ...newCap, approvedBy: "" }, ...others])],
    ["one with no reason", JSON.stringify([{ ...newCap, why: "" }, ...others])],
    ["an option misspelt", JSON.stringify([misspelt, ...others])],
    ["one twice", JSON.stringify([widened, ...BUCKETED])],
  ])("are refused, and nothing judged: %s", async (_what, bucketed) => {
    // Arrange
    const repo = repoWith(listWith(bucketed));
    const right = repoWith(listWith(JSON.stringify(BUCKETED)));

    // Act
    const { exit } = await lintCounts(repo);
    const judged = await lintCounts(right);

    // Assert: the right one is judged, and past a list with no rows.
    expect(exit).toBe("2");
    expect(judged.exit).toBe("1");
  });
});

describe("a smell put in whole", () => {
  const bucketed = [{ smell: "let", why: "a test's", approvedBy: WORDS }];
  const row = { package: "packages/one", part: "src", smell: "let", most: 1 };
  it.concurrent("fails nothing, and is counted for later", async () => {
    // Arrange
    const repo = await listed();
    put(repo, SMELLS_LIST, JSON.stringify({ approvedBy: WORDS, bucketed, rows: [] }));

    // Act
    const { said } = await codeSmells(repo);
    const later = await forLater(repo, "--of", "let");

    // Assert
    expect(said).not.toContain("packages/one src: let");
    expect(said).toContain("for later");
    expect(later.said).toContain("packages/one/src/one.ts:3");
    expect(later.exit).toBe("0");
  });

  it.concurrent("has its rows asked to come out", async () => {
    // Arrange
    const repo = await listed();
    put(repo, SMELLS_LIST, JSON.stringify({ approvedBy: WORDS, bucketed, rows: [row] }));

    // Act
    const checked = await codeSmells(repo);

    // Assert
    expect(checked.said).toMatch(/packages\/one src: let\b[^\n]*take/u);
    expect(checked.exit).toBe("1");
  });
});

describe("counts:for-later", () => {
  it.concurrent("says each rule, the most first, its files and why, and ends 0", async () => {
    // Arrange
    const repo = await withSteps();

    // Act
    const { exit, said } = await forLater(repo);
    const placed = BUCKETED.map(({ rule }) => said.indexOf(rule));

    // Assert
    expect(exit).toBe("0");
    expect(placed).not.toContain(-1);
    expect(Math.max(...placed.slice(0, 2))).toBeLessThan(Math.min(...placed.slice(2)));
    expect(
      [STEPS, HELD, "it's how a step is written"].filter((one) => !said.includes(one)),
    ).toStrictEqual([]);
  });

  it.concurrent("gives one rule's lines with --of, and no other's", async () => {
    // Arrange
    const repo = await withSteps();

    // Act
    const { exit, said } = await forLater(repo, "--of", "vitest/valid-expect");

    // Assert
    expect(exit).toBe("0");
    expect(said).toContain(`${STEPS}:7`);
    expect(said).not.toContain("eslint/new-cap");
  });
});
