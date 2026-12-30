import { posix } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { Subject } from "#src/partRules/subjects/subjects.contract.ts";
import type { Words } from "#tests/helpers/written.ts";
import { askedAs, checked, folderOf, givenBy, PARTS } from "./tangled.ts";

/** slice-049c, Designs 1 and 4: every pair of parts, by every way that an import is written, in the real lint. */

/** The rule in the plan's words: the program uses them all, each uses the ground and the words, and the ground the words. */
const isAllowed = (from: Subject, to: Subject): boolean =>
  from === "program" ||
  (to === "words" && from !== "words") ||
  (to === "ground" && from !== "words" && from !== "ground");

const PAIRS = PARTS.flatMap((from) =>
  PARTS.filter((to) => to !== from).map((to) => ({ from, to })),
);
const REFUSED = PAIRS.filter(({ from, to }) => !isAllowed(from, to));

/** A file for each pair, that imports the other part's as `written` has it. */
const eachPair = (written: (at: Words, from: Words) => Words) =>
  Object.fromEntries(
    PAIRS.map(({ from, to }) => {
      const file = `${folderOf(from)}/uses-${to}.ts`;
      return [file, written(givenBy(to), file)];
    }),
  );

const WAYS = [
  {
    way: "a name",
    written: (at: Words) => `import { given } from "${askedAs(at)}";\nvoid given;\n`,
  },
  {
    way: "a type alone",
    written: (at: Words) =>
      `import type { Given } from "${askedAs(at)}";\nexport type Mine = [Given];\n`,
  },
  {
    way: "a type among names",
    written: (at: Words) =>
      `import { type Given } from "${askedAs(at)}";\nexport type Mine = [Given];\n`,
  },
  {
    way: "all of it",
    written: (at: Words) => `import * as all from "${askedAs(at)}";\nvoid all;\n`,
  },
  { way: "no names", written: (at: Words) => `import "${askedAs(at)}";\n` },
  {
    way: "import()",
    written: (at: Words) => `export const later = () => import("${askedAs(at)}");\n`,
  },
  {
    way: "a type of import()",
    written: (at: Words) => `export type Mine = import("${askedAs(at)}").Given;\n`,
  },
  {
    way: "the way there",
    written: (at: Words, from: Words) =>
      `import { given } from "${posix.relative(posix.dirname(from), at)}";\nvoid given;\n`,
  },
];

describe("a part that uses another, in every pair", () => {
  it.each(WAYS)(
    "is counted where it may not, and nowhere else, by $way",
    { timeout: PROGRAM_LIMIT_MS },
    async ({ written }) => {
      // Act
      const { counts, exit } = await checked({ files: eachPair(written) });

      // Assert
      const found = counts.map((each) => `${each.of} at ${each.in}`);
      expect(found.toSorted()).toStrictEqual(
        REFUSED.map(({ from, to }) => `${from} uses ${to} at ${givenBy(to)}`).toSorted(),
      );
      expect(exit).toBe(1);
    },
  );

  it("is 38 pairs of the 56 that may not", () => {
    // Act
    const many = [PAIRS.length, REFUSED.length];

    // Assert
    expect(many).toStrictEqual([56, 38]);
  });
});

const GIVES_ON = [
  { way: "by a name", written: (at: Words) => `export { given } from "${at}";\n` },
  { way: "by a type", written: (at: Words) => `export type { Given } from "${at}";\n` },
  { way: "whole", written: (at: Words) => `export * from "${at}";\n` },
  { way: "whole, by one name", written: (at: Words) => `export * as all from "${at}";\n` },
  {
    way: "once imported",
    written: (at: Words) => `import { given } from "${at}";\nexport { given };\n`,
  },
  {
    way: "once imported, by another name",
    written: (at: Words) => `import { given as mine } from "${at}";\nexport { mine as theirs };\n`,
  },
];

describe("a part that gives on what another has", () => {
  it.each(GIVES_ON)(
    "ends it 2 with no counts where it may not use it, $way",
    { timeout: PROGRAM_LIMIT_MS },
    async ({ written }) => {
      // Arrange
      const file = `${folderOf("runs")}/on.ts`;

      // Act
      const report = await checked({ files: { [file]: written(askedAs(givenBy("slices"))) } });

      // Assert
      expect(report).toMatchObject({ exit: 2, counts: [] });
      expect(report.lines.filter((line) => line.includes(file))).toHaveLength(1);
      expect(report.lines[0]).toContain(givenBy("slices"));
    },
  );

  it.each(GIVES_ON)(
    "is let by where it may, $way",
    { timeout: PROGRAM_LIMIT_MS },
    async ({ written }) => {
      // Arrange
      const file = `${folderOf("runs")}/on.ts`;

      // Act
      const report = await checked({ files: { [file]: written(askedAs(givenBy("ground"))) } });

      // Assert
      expect(report).toMatchObject({ exit: 0, counts: [] });
    },
  );
});
