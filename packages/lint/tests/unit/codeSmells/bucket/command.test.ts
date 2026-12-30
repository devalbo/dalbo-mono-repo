import { describe, expect, it } from "vitest";
import type { Argv } from "#src/codeSmells/asked.ts";
import { LATER_USAGE } from "#src/codeSmells/bucket/command.ts";
import { DAILY_RULES } from "#src/lintCounts/dailyRules.ts";
import { printed } from "#tests/helpers/lintOutput.ts";
import { at, type Given, laterOf, LET_LATER, OTHER, STEPS, THIRD } from "./laterScene.ts";

/** `pnpm counts:for-later` (src/codeSmells/bucket/command.ts). */

const CAPITALS = "a step's name is a capital, by Gherkin's own way";

describe("forLaterRun, of everything", () => {
  it("goes by what each is for, the junk drawer last, and by rule under it, the most first", async () => {
    // Act
    const { exit, lines } = await laterOf({ smells: LET_LATER });

    // Assert
    expect(exit).toBe(0);
    expect(lines.map((line) => line.replace(/, as .*$/u, ""))).toStrictEqual([
      "5 for later, which fail nothing",
      "for later as scenario-style:",
      "eslint/new-cap: 3",
      `  ${STEPS}: 2`,
      `  ${OTHER}: 1`,
      "let: 1",
      `  ${STEPS}: 1`,
      "vitest/no-standalone-expect: 0",
      "vitest/require-hook: 0",
      "for later as junk-drawer:",
      "vitest/valid-expect: 1",
      "  to look at: whether what's given to `expect` after the value, the words it fails with, is our style in every test",
      `  ${STEPS}: 1`,
    ]);
    expect(lines[2]).toContain(CAPITALS);
  });
});

describe("forLaterRun, of as many, and of no smells", () => {
  it("goes by name where there are as many, of files and of rules", async () => {
    // Arrange
    const finds = [THIRD, STEPS, OTHER].map((file) => at("vitest(valid-expect)", file, 1));
    const lintSaid = printed(finds, 3, DAILY_RULES.length);

    // Act
    const { lines } = await laterOf({ lintSaid });

    // Assert
    expect(lines.map((line) => line.replace(/: .*$/u, ""))).toStrictEqual([
      "3 for later, which fail nothing",
      "for later as scenario-style:",
      "eslint/new-cap",
      "vitest/no-standalone-expect",
      "vitest/require-hook",
      "for later as junk-drawer:",
      "vitest/valid-expect",
      "  to look at",
      `  ${STEPS}`,
      `  ${THIRD}`,
      `  ${OTHER}`,
    ]);
  });

  it("leaves the smells' lint unrun where none of them is for later", async () => {
    // Act
    const { exit, lines } = await laterOf({ smellsSaid: printed("", 3, 22) });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toBe("4 for later, which fail nothing");
  });
});

describe("forLaterRun --of", () => {
  it("has one rule's or smell's alone, with each line in order", async () => {
    // Act
    const [rule, smell] = await Promise.all(
      ["eslint/new-cap", "let"].map((of) => laterOf({ smells: LET_LATER }, "--of", of, "/repo")),
    );

    // Assert
    expect(rule?.lines.slice(2)).toStrictEqual([
      `  ${STEPS}: 2`,
      `    ${STEPS}:1`,
      `    ${STEPS}:3`,
      `  ${OTHER}: 1`,
      `    ${OTHER}:2`,
    ]);
    expect(smell?.lines).toStrictEqual([
      "for later as scenario-style:",
      "let: 1, as a step's own",
      `  ${STEPS}: 1`,
      `    ${STEPS}:2`,
    ]);
  });

  it("says so of one with nothing for later, and refuses a name that's neither", async () => {
    // Act
    const answers = await Promise.all(
      ["eslint/max-params", "any", "eslint/nothing"].map((of) => laterOf({}, "--of", of)),
    );

    // Assert
    expect(answers).toStrictEqual([
      { exit: 0, lines: ["eslint/max-params: nothing it finds is for later"] },
      { exit: 0, lines: ["any: nothing it finds is for later"] },
      { exit: 2, lines: ["✗ eslint/nothing is no design rule, and no smell", LATER_USAGE] },
    ]);
  });
});

describe("forLaterRun, where it can't look", () => {
  it.each<{ readonly how: Given; readonly says: Argv[number] }>([
    { how: { git: "can't" }, says: "✗ couldn't look: git couldn't list the root's files" },
    { how: { smells: "{" }, says: "✗ couldn't look: code-smells.approved.json: not JSON" },
    {
      how: { smells: LET_LATER, smellsSaid: printed("", 3, 22) },
      says: "✗ couldn't look: ✗ oxlint didn't print what it found as JSON",
    },
  ])("ends 2 and says $says", async ({ how, says }) => {
    // Act
    const answer = await laterOf(how);

    // Assert
    expect(answer).toStrictEqual({ exit: 2, lines: [says] });
  });

  it("ends 2 where the design rules' lint printed nothing", async () => {
    // Act
    const { exit, lines } = await laterOf({ lintSaid: printed("", 3, 22) });

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain("✗ oxlint couldn't run, or be read: ");
  });

  it.each([[["a", "b"]], [["--rule", "let"]], [["--of"]]])(
    "says how it's run, given %j",
    async (argv) => {
      // Act
      const answer = await laterOf({}, ...argv);

      // Assert
      expect(answer).toStrictEqual({ exit: 2, lines: [LATER_USAGE] });
    },
  );
});
