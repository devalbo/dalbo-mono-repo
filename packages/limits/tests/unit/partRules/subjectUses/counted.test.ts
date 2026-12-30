import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { Subject } from "#src/partRules/subjects/subjects.contract.ts";
import type { Words } from "#tests/helpers/written.ts";
import { askedAs, checked, folderOf, givenBy, pairsOf } from "./tangled.ts";

/** slice-049c, Designs 2, 5 and 7: what's counted is the files used, once a pair, and each pair is held to its row. */

const uses = (...parts: readonly Subject[]): Words =>
  parts.map((part) => `import "${askedAs(givenBy(part))}";\n`).join("");
const RUNS = folderOf("runs");
const SLICES = folderOf("slices");

const COUNTED = [
  {
    title: "one file that two use, once",
    files: { [`${RUNS}/one.ts`]: uses("slices"), [`${RUNS}/two.ts`]: uses("slices") },
    pairs: [["runs uses slices", 1]],
  },
  {
    title: "one that two lines of a file use, once",
    files: { [`${RUNS}/one.ts`]: uses("slices", "slices") },
    pairs: [["runs uses slices", 1]],
  },
  {
    title: "two files of a part, as two",
    files: {
      [`${SLICES}/more.ts`]: "export {};\n",
      [`${RUNS}/one.ts`]: `${uses("slices")}import "#src/slices/more.ts";\n`,
    },
    pairs: [["runs uses slices", 2]],
  },
  {
    title: "one that two parts use, once for each",
    files: { [`${RUNS}/one.ts`]: uses("slices"), [`${folderOf("stores")}/one.ts`]: uses("slices") },
    pairs: [
      ["runs uses slices", 1],
      ["stores uses slices", 1],
    ],
  },
  {
    title: "what two parts use of each other, each way",
    files: { [`${RUNS}/one.ts`]: uses("slices"), [`${SLICES}/one.ts`]: uses("runs") },
    pairs: [
      ["runs uses slices", 1],
      ["slices uses runs", 1],
    ],
  },
  {
    title: "nothing of a test, or of what tests share",
    files: {
      "packages/dalbo/tests/unit/runs/one.test.ts": uses("slices", "messages"),
      "packages/dalbo/shared-test/one.ts": uses("slices", "messages"),
    },
    pairs: [],
  },
  {
    title: "nothing of another package's",
    files: { "packages/facts/src/runs/one.ts": uses("slices") },
    pairs: [],
  },
];

describe("subject-uses counts", () => {
  it.each(COUNTED)("$title", { timeout: PROGRAM_LIMIT_MS }, async ({ files, pairs }) => {
    // Act
    const report = await checked({ files });

    // Assert
    expect(pairsOf(report)).toStrictEqual(pairs);
  });
});

const TWO = {
  [`${RUNS}/one.ts`]: `export const own = 1;\n${uses("slices")}`,
  [`${RUNS}/two.ts`]: uses("slices", "stores"),
};

describe("a pair and its row", () => {
  it("passes where each has as many as its row", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Act
    const report = await checked({
      files: TWO,
      rows: [
        ["runs", "slices", 1],
        ["runs", "stores", 1],
      ],
    });

    // Assert
    expect(report.exit).toBe(0);
    expect(pairsOf(report)).toHaveLength(2);
  });

  it(
    "over it, names each import of that pair, and none of another",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Act
      const { exit, lines } = await checked({ files: TWO, rows: [["runs", "stores", 1]] });

      // Assert
      expect(exit).toBe(1);
      expect(lines.filter((line) => line.startsWith("  "))).toStrictEqual([
        `  ${RUNS}/one.ts:2: uses ${givenBy("slices")}`,
        `  ${RUNS}/two.ts:1: uses ${givenBy("slices")}`,
      ]);
    },
  );
});

describe("a pair that has less than its row", () => {
  it.each([
    { title: "fewer than its row", files: TWO, most: 2 },
    { title: "none, and a row", files: {}, most: 1 },
  ])(
    "fails with $title, and says what lowers it",
    { timeout: PROGRAM_LIMIT_MS },
    async ({ files, most }) => {
      // Act
      const { exit, lines } = await checked({
        files,
        rows: [["messages", "slices", most]],
      });

      // Assert
      expect(exit).toBe(1);
      expect(lines.join("\n")).toContain("pnpm lists:today");
    },
  );
});

describe("subject-uses --of a part", () => {
  it(
    "lists each import of its own that goes against the rule, and no other part's",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const files = { ...TWO, [`${SLICES}/one.ts`]: uses("messages", "ground") };

      // Act
      const { exit, lines } = await checked({ files, argv: ["--of", "runs"] });

      // Assert
      const said = lines.join("\n");
      expect(exit).toBe(0);
      expect(said).toContain(`${RUNS}/one.ts:2`);
      expect(said).toContain(`${RUNS}/two.ts:1`);
      expect(said).toContain(`${RUNS}/two.ts:2`);
      expect(said).not.toContain(`${SLICES}/one.ts`);
    },
  );

  it("is refused for what's no part", async () => {
    // Act
    const { exit, lines } = await checked({ files: {}, argv: ["--of", "none"] });

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain("usage:");
  });
});
