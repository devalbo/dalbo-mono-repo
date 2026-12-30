import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { holdsSchema } from "#src/partRules/subjects/subjects.contract.ts";
import { checked, type Held, pairsOf, SRC } from "./tangled.ts";

/** slice-049c, Design 3: whose each file is, by `HOLDS` and `PROGRAMS`. */

const held = (path: Held["path"], subject: Held["subject"]): Held => ({ path, subject });
const PART = `${SRC}/runs/deep/apart.ts`;
const USES = { [PART]: 'import "#src/slices/given.ts";\n' };

describe("a file that a folder and a longer path both hold", () => {
  it.each([
    { title: "the file itself", more: [held(PART, "slices")], pairs: [] },
    { title: "a folder within the folder", more: [held(`${SRC}/runs/deep`, "slices")], pairs: [] },
    {
      title: "the file, within that",
      more: [held(PART, "stores"), held(`${SRC}/runs/deep`, "slices")],
      pairs: [["stores uses slices", 1]],
    },
    { title: "none", more: [], pairs: [["runs uses slices", 1]] },
  ])("is the longest's: $title", { timeout: PROGRAM_LIMIT_MS }, async ({ more, pairs }) => {
    // Act
    const report = await checked({ files: USES, held: more });

    // Assert
    expect(pairsOf(report)).toStrictEqual(pairs);
  });

  it("is the program's, within a part's folder", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const files = {
      [`${SRC}/cli/runsCli.ts`]: 'import "#src/slices/given.ts";\n',
      [`${SRC}/cli/words.ts`]: "export {};\n",
    };

    // Act
    const report = await checked({ files, held: [held(`${SRC}/cli`, "words")] });

    // Assert
    expect(report).toMatchObject({ exit: 0, counts: [] });
  });

  it(
    "isn't a folder's whose name only begins as its does",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const files = { [`${SRC}/runsLater/one.ts`]: "export {};\n" };

      // Act
      const { exit, lines } = await checked({ files });

      // Assert
      expect(exit).toBe(2);
      expect(lines[0]).toContain(`${SRC}/runsLater/one.ts`);
    },
  );
});

describe("a file that's nobody's", () => {
  it(
    "ends it 2, by name, with no counts, whatever else is found",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const files = {
        ...USES,
        [`${SRC}/new.ts`]: "export {};\n",
        [`${SRC}/newer.mjs`]: "export {};\n",
      };

      // Act
      const { exit, lines, counts } = await checked({ files });

      // Assert
      expect({ exit, counts }).toStrictEqual({ exit: 2, counts: [] });
      expect(lines.filter((line) => line.startsWith(`✗ ${SRC}/new`))).toHaveLength(2);
    },
  );
});

describe("a path that holds no file", () => {
  it("ends it 1, by name, with what's counted", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Act
    const report = await checked({
      files: USES,
      rows: [["runs", "slices", 1]],
      held: [held(`${SRC}/gone`, "runs"), held(`${SRC}/gone.ts`, "words")],
    });

    // Assert
    expect(report.exit).toBe(1);
    expect(report.lines.filter((line) => line.startsWith(`✗ ${SRC}/gone`))).toHaveLength(2);
    expect(pairsOf(report)).toStrictEqual([["runs uses slices", 1]]);
  });
});

describe("HOLDS can't have", () => {
  it.each([
    { title: "a file of the program's", rows: [{ path: PART, subject: "program" }] },
    { title: "a path twice", rows: [held(PART, "runs"), held(PART, "slices")] },
    { title: "a part there isn't", rows: [{ path: PART, subject: "others" }] },
    { title: "nothing", rows: [] },
  ])("$title", ({ rows }) => {
    // Act
    const read = holdsSchema.safeParse(rows);

    // Assert
    expect(read.success).toBe(false);
  });
});
